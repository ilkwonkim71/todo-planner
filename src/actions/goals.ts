"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { SAVE_FAILED_MESSAGE, type ActionResult } from "@/lib/action-state";
import { connectDB } from "@/lib/db";
import { goalInputFromFormData, goalInputSchema, objectIdSchema } from "@/lib/schemas/goal";
import { Goal } from "@/models/Goal";
import { WeeklyObjective } from "@/models/WeeklyObjective";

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

export async function createGoal(formData: FormData): Promise<ActionResult> {
  const parsed = goalInputSchema.safeParse(goalInputFromFormData(formData));
  if (!parsed.success) return invalid(parsed.error);

  try {
    await connectDB();
    await Goal.create({ ...parsed.data, horizon: "1y" });
  } catch (error) {
    console.error("createGoal failed", error);
    return { ok: false, message: SAVE_FAILED_MESSAGE };
  }

  revalidateGoalViews();
  return { ok: true };
}

export async function updateGoal(id: string, formData: FormData): Promise<ActionResult> {
  const idResult = objectIdSchema.safeParse(id);
  if (!idResult.success) return { ok: false, message: "잘못된 목표입니다." };

  const parsed = goalInputSchema.safeParse(goalInputFromFormData(formData));
  if (!parsed.success) return invalid(parsed.error);

  try {
    await connectDB();
    const updated = await Goal.findOneAndUpdate(
      { _id: idResult.data, horizon: "1y" },
      { $set: parsed.data },
      { runValidators: true },
    );
    if (!updated) return { ok: false, message: "목표를 찾을 수 없습니다. 이미 삭제됐을 수 있습니다." };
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
  const idResult = objectIdSchema.safeParse(id);
  if (!idResult.success) return { ok: false, message: "잘못된 목표입니다." };

  try {
    await connectDB();
    const deleted = await Goal.findByIdAndDelete(idResult.data);
    if (!deleted) return { ok: false, message: "목표를 찾을 수 없습니다. 이미 삭제됐을 수 있습니다." };

    await Promise.all([
      WeeklyObjective.updateMany({ goalId: idResult.data }, { $set: { goalId: null } }),
      Goal.updateMany({ parentGoalId: idResult.data }, { $set: { parentGoalId: null } }),
    ]);
  } catch (error) {
    console.error("deleteGoal failed", error);
    return { ok: false, message: "삭제하지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }

  revalidateGoalViews();
  return { ok: true };
}
