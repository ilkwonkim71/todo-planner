"use server";

import { revalidatePath } from "next/cache";
import type { Types } from "mongoose";
import { z } from "zod";
import { SAVE_FAILED_MESSAGE, type ActionResult } from "@/lib/action-state";
import { requireUserId } from "@/lib/auth/session";
import { connectDB } from "@/lib/db";
import { objectIdSchema } from "@/lib/schemas/goal";
import {
  memoSchema,
  objectiveInputFromFormData,
  objectiveInputSchema,
  weekStartSchema,
} from "@/lib/schemas/weeklyPlan";
import { Goal } from "@/models/Goal";
import { Task } from "@/models/Task";
import { MAX_OBJECTIVES_PER_WEEK, WeeklyObjective } from "@/models/WeeklyObjective";
import { WeeklyPlan } from "@/models/WeeklyPlan";

function invalid(error: z.ZodError): ActionResult {
  return {
    ok: false,
    message: "입력값을 확인해 주세요.",
    fieldErrors: z.flattenError(error).fieldErrors,
  };
}

function revalidateWeekViews() {
  revalidatePath("/week/[weekStart]", "page");
  revalidatePath("/");
}

/** 그 주의 계획을 찾고, 없으면 만든다. (첫 저장 시점에 생성) */
async function ensureWeeklyPlan(userId: Types.ObjectId, weekStart: string) {
  return WeeklyPlan.findOneAndUpdate(
    { userId, weekStart },
    { $setOnInsert: { userId, weekStart } },
    { upsert: true, new: true },
  );
}

/** 연결하려는 1년 목표가 실제로 있는지 확인한다. */
async function goalExists(goalId: string | null, userId: Types.ObjectId) {
  if (!goalId) return true;
  return (await Goal.exists({ _id: goalId, horizon: "1y", userId })) !== null;
}

/** 주간 메모·회고처럼 입력 중인 화면이 원본인 글을 저장한다. 첫 저장 때 주간 계획을 만든다. */
async function saveWeeklyText(
  weekStart: string,
  field: "memo" | "retrospective",
  text: string,
): Promise<ActionResult> {
  const userId = await requireUserId();
  const week = weekStartSchema.safeParse(weekStart);
  if (!week.success) return { ok: false, message: "잘못된 주입니다." };
  const parsed = memoSchema.safeParse(text);
  if (!parsed.success) return invalid(parsed.error);

  try {
    await connectDB();
    await WeeklyPlan.findOneAndUpdate(
      { userId, weekStart: week.data },
      { $set: { [field]: parsed.data }, $setOnInsert: { userId, weekStart: week.data } },
      { upsert: true },
    );
  } catch (error) {
    console.error(`saveWeeklyText(${field}) failed`, error);
    return { ok: false, message: SAVE_FAILED_MESSAGE };
  }

  // 입력 중인 화면이 원본이므로 그 화면은 갱신하지 않는다. 대시보드 미리보기만 갱신.
  revalidatePath("/");
  return { ok: true };
}

export async function saveWeeklyMemo(weekStart: string, memo: string): Promise<ActionResult> {
  return saveWeeklyText(weekStart, "memo", memo);
}

export async function saveWeeklyRetrospective(weekStart: string, text: string): Promise<ActionResult> {
  return saveWeeklyText(weekStart, "retrospective", text);
}

export async function createWeeklyObjective(
  weekStart: string,
  formData: FormData,
): Promise<ActionResult> {
  const userId = await requireUserId();
  const week = weekStartSchema.safeParse(weekStart);
  if (!week.success) return { ok: false, message: "잘못된 주입니다." };
  const parsed = objectiveInputSchema.safeParse(objectiveInputFromFormData(formData));
  if (!parsed.success) return invalid(parsed.error);

  try {
    await connectDB();
    if (!(await goalExists(parsed.data.goalId, userId))) {
      return { ok: false, message: "연결하려는 1년 목표를 찾을 수 없습니다." };
    }

    const plan = await ensureWeeklyPlan(userId, week.data);
    // 한 사용자가 같은 주에 동시에 만드는 경합은 고려하지 않는다.
    const count = await WeeklyObjective.countDocuments({ weeklyPlanId: plan._id });
    if (count >= MAX_OBJECTIVES_PER_WEEK) {
      return {
        ok: false,
        message: `주간 목표는 최대 ${MAX_OBJECTIVES_PER_WEEK}개까지 만들 수 있습니다.`,
      };
    }

    const last = await WeeklyObjective.findOne({ weeklyPlanId: plan._id })
      .sort({ order: -1 })
      .select({ order: 1 })
      .lean();

    await WeeklyObjective.create({
      userId,
      weeklyPlanId: plan._id,
      title: parsed.data.title,
      goalId: parsed.data.goalId,
      order: (last?.order ?? -1) + 1,
    });
  } catch (error) {
    console.error("createWeeklyObjective failed", error);
    return { ok: false, message: SAVE_FAILED_MESSAGE };
  }

  revalidateWeekViews();
  return { ok: true };
}

export async function updateWeeklyObjective(
  id: string,
  formData: FormData,
): Promise<ActionResult> {
  const userId = await requireUserId();
  const idResult = objectIdSchema.safeParse(id);
  if (!idResult.success) return { ok: false, message: "잘못된 주간 목표입니다." };
  const parsed = objectiveInputSchema.safeParse(objectiveInputFromFormData(formData));
  if (!parsed.success) return invalid(parsed.error);

  try {
    await connectDB();
    if (!(await goalExists(parsed.data.goalId, userId))) {
      return { ok: false, message: "연결하려는 1년 목표를 찾을 수 없습니다." };
    }
    const updated = await WeeklyObjective.findOneAndUpdate(
      { _id: idResult.data, userId },
      { $set: parsed.data },
      { runValidators: true },
    );
    if (!updated) return { ok: false, message: "주간 목표를 찾을 수 없습니다. 이미 삭제됐을 수 있습니다." };
  } catch (error) {
    console.error("updateWeeklyObjective failed", error);
    return { ok: false, message: SAVE_FAILED_MESSAGE };
  }

  revalidateWeekViews();
  return { ok: true };
}

/** 주간 목표를 삭제한다. 연결된 할 일은 지우지 않고 연결만 푼다. */
export async function deleteWeeklyObjective(id: string): Promise<ActionResult> {
  const userId = await requireUserId();
  const idResult = objectIdSchema.safeParse(id);
  if (!idResult.success) return { ok: false, message: "잘못된 주간 목표입니다." };

  try {
    await connectDB();
    const deleted = await WeeklyObjective.findOneAndDelete({ _id: idResult.data, userId });
    if (!deleted) return { ok: false, message: "주간 목표를 찾을 수 없습니다. 이미 삭제됐을 수 있습니다." };
    await Task.updateMany(
      { userId, weeklyObjectiveId: idResult.data },
      { $set: { weeklyObjectiveId: null } },
    );
  } catch (error) {
    console.error("deleteWeeklyObjective failed", error);
    return { ok: false, message: "삭제하지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }

  revalidateWeekViews();
  return { ok: true };
}
