"use server";

import { revalidatePath } from "next/cache";
import type { Types } from "mongoose";
import { z } from "zod";
import { SAVE_FAILED_MESSAGE, type ActionResult } from "@/lib/action-state";
import { requireUserId } from "@/lib/auth/session";
import { connectDB } from "@/lib/db";
import { goalInputFromFormData, goalInputSchema, objectIdSchema, type GoalInput } from "@/lib/schemas/goal";
import { GOAL_HORIZONS, type GoalHorizon } from "@/lib/task-constants";
import { Goal } from "@/models/Goal";
import { WeeklyObjective } from "@/models/WeeklyObjective";

const NOT_FOUND = "목표를 찾을 수 없습니다. 이미 삭제됐을 수 있습니다.";

function invalid(error: z.ZodError): ActionResult {
  return {
    ok: false,
    message: "입력값을 확인해 주세요.",
    fieldErrors: z.flattenError(error).fieldErrors,
  };
}

function revalidateGoalViews() {
  revalidatePath("/goals");
  revalidatePath("/");
}

/**
 * 목표 종류에 맞게 저장할 값을 만든다. 3년 목표는 상위 목표를 갖지 않는다.
 * 1년 목표의 상위 목표는 실제 있는 3년 목표여야 한다. 아니면 오류 메시지를 돌려준다.
 */
async function toGoalFields(horizon: GoalHorizon, input: GoalInput, userId: Types.ObjectId) {
  if (horizon === "3y" || !input.parentGoalId) return { fields: { ...input, parentGoalId: null } };
  const parentExists = await Goal.exists({ _id: input.parentGoalId, horizon: "3y", userId });
  if (!parentExists) return { error: "연결하려는 3년 목표를 찾을 수 없습니다." };
  return { fields: input };
}

export async function createGoal(horizon: GoalHorizon, formData: FormData): Promise<ActionResult> {
  const userId = await requireUserId();
  if (!GOAL_HORIZONS.includes(horizon)) return { ok: false, message: "잘못된 목표 종류입니다." };
  const parsed = goalInputSchema.safeParse(goalInputFromFormData(formData));
  if (!parsed.success) return invalid(parsed.error);

  try {
    await connectDB();
    const { fields, error } = await toGoalFields(horizon, parsed.data, userId);
    if (error) return { ok: false, message: error };
    await Goal.create({ ...fields, horizon, userId });
  } catch (error) {
    console.error("createGoal failed", error);
    return { ok: false, message: SAVE_FAILED_MESSAGE };
  }

  revalidateGoalViews();
  return { ok: true };
}

export async function updateGoal(id: string, formData: FormData): Promise<ActionResult> {
  const userId = await requireUserId();
  const idResult = objectIdSchema.safeParse(id);
  if (!idResult.success) return { ok: false, message: "잘못된 목표입니다." };

  const parsed = goalInputSchema.safeParse(goalInputFromFormData(formData));
  if (!parsed.success) return invalid(parsed.error);
  if (parsed.data.parentGoalId === idResult.data) {
    return { ok: false, message: "목표를 자기 자신에 연결할 수 없습니다." };
  }

  try {
    await connectDB();
    const goal = await Goal.findOne({ _id: idResult.data, userId }, { horizon: 1 }).lean();
    if (!goal) return { ok: false, message: NOT_FOUND };

    const { fields, error } = await toGoalFields(goal.horizon, parsed.data, userId);
    if (error) return { ok: false, message: error };
    await Goal.updateOne({ _id: idResult.data, userId }, { $set: fields }, { runValidators: true });
  } catch (error) {
    console.error("updateGoal failed", error);
    return { ok: false, message: SAVE_FAILED_MESSAGE };
  }

  revalidateGoalViews();
  return { ok: true };
}

/**
 * 목표를 삭제한다. 이 목표를 가리키던 주간 목표와 하위 목표는 지우지 않고 연결만 푼다.
 */
export async function deleteGoal(id: string): Promise<ActionResult> {
  const userId = await requireUserId();
  const idResult = objectIdSchema.safeParse(id);
  if (!idResult.success) return { ok: false, message: "잘못된 목표입니다." };

  try {
    await connectDB();
    const deleted = await Goal.findOneAndDelete({ _id: idResult.data, userId });
    if (!deleted) return { ok: false, message: NOT_FOUND };

    await Promise.all([
      WeeklyObjective.updateMany({ userId, goalId: idResult.data }, { $set: { goalId: null } }),
      Goal.updateMany({ userId, parentGoalId: idResult.data }, { $set: { parentGoalId: null } }),
    ]);
  } catch (error) {
    console.error("deleteGoal failed", error);
    return { ok: false, message: "삭제하지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }

  revalidateGoalViews();
  return { ok: true };
}
