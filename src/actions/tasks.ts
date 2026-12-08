"use server";

import { revalidatePath } from "next/cache";
import type { Types } from "mongoose";
import { z } from "zod";
import { SAVE_FAILED_MESSAGE, type ActionResult } from "@/lib/action-state";
import { requireUserId } from "@/lib/auth/session";
import { connectDB } from "@/lib/db";
import { objectIdSchema } from "@/lib/schemas/goal";
import { moveTaskSchema, taskInputFromFormData, taskInputSchema, type MoveTaskInput } from "@/lib/schemas/task";
import { weekStartSchema } from "@/lib/schemas/weeklyPlan";
import { Task } from "@/models/Task";
import { WeeklyObjective } from "@/models/WeeklyObjective";
import { WeeklyPlan } from "@/models/WeeklyPlan";

const NOT_FOUND = "할 일을 찾을 수 없습니다. 이미 삭제됐을 수 있습니다.";
const OBJECTIVE_MISMATCH = "선택한 주간 목표가 이 주의 목표가 아닙니다. 새로고침 후 다시 시도해 주세요.";

function invalid(error: z.ZodError): ActionResult {
  return { ok: false, message: "입력값을 확인해 주세요.", fieldErrors: z.flattenError(error).fieldErrors };
}

function revalidateTaskViews() {
  revalidatePath("/week/[weekStart]", "page");
  revalidatePath("/board/[weekStart]", "page");
  revalidatePath("/");
}

/** 주간 목표가 같은 주의 것인지 확인한다. (연결 안 함이면 통과) */
async function objectiveBelongsTo(objectiveId: string | null, weeklyPlanId: Types.ObjectId) {
  if (!objectiveId) return true;
  return (await WeeklyObjective.exists({ _id: objectiveId, weeklyPlanId })) !== null;
}

export async function createTask(weekStart: string, formData: FormData): Promise<ActionResult> {
  const userId = await requireUserId();
  const week = weekStartSchema.safeParse(weekStart);
  if (!week.success) return { ok: false, message: "잘못된 주입니다." };
  const parsed = taskInputSchema.safeParse(taskInputFromFormData(formData));
  if (!parsed.success) return invalid(parsed.error);

  try {
    await connectDB();
    const plan = await WeeklyPlan.findOneAndUpdate(
      { userId, weekStart: week.data },
      { $setOnInsert: { userId, weekStart: week.data } },
      { upsert: true, new: true },
    );
    if (!(await objectiveBelongsTo(parsed.data.weeklyObjectiveId, plan._id))) {
      return { ok: false, message: OBJECTIVE_MISMATCH };
    }

    // 새 할 일은 '할 일' 열의 맨 아래에 붙인다.
    const last = await Task.findOne({ weeklyPlanId: plan._id, status: "todo" })
      .sort({ order: -1 })
      .select({ order: 1 })
      .lean();

    await Task.create({ ...parsed.data, userId, weeklyPlanId: plan._id, status: "todo", order: (last?.order ?? -1) + 1 });
  } catch (error) {
    console.error("createTask failed", error);
    return { ok: false, message: SAVE_FAILED_MESSAGE };
  }

  revalidateTaskViews();
  return { ok: true };
}

export async function updateTask(id: string, formData: FormData): Promise<ActionResult> {
  const userId = await requireUserId();
  const idResult = objectIdSchema.safeParse(id);
  if (!idResult.success) return { ok: false, message: "잘못된 할 일입니다." };
  const parsed = taskInputSchema.safeParse(taskInputFromFormData(formData));
  if (!parsed.success) return invalid(parsed.error);

  try {
    await connectDB();
    const task = await Task.findOne({ _id: idResult.data, userId }, { weeklyPlanId: 1 }).lean();
    if (!task) return { ok: false, message: NOT_FOUND };
    if (!(await objectiveBelongsTo(parsed.data.weeklyObjectiveId, task.weeklyPlanId))) {
      return { ok: false, message: OBJECTIVE_MISMATCH };
    }
    await Task.updateOne({ _id: idResult.data, userId }, { $set: parsed.data }, { runValidators: true });
  } catch (error) {
    console.error("updateTask failed", error);
    return { ok: false, message: SAVE_FAILED_MESSAGE };
  }

  revalidateTaskViews();
  return { ok: true };
}

export async function deleteTask(id: string): Promise<ActionResult> {
  const userId = await requireUserId();
  const idResult = objectIdSchema.safeParse(id);
  if (!idResult.success) return { ok: false, message: "잘못된 할 일입니다." };

  try {
    await connectDB();
    const deleted = await Task.findOneAndDelete({ _id: idResult.data, userId });
    if (!deleted) return { ok: false, message: NOT_FOUND };
  } catch (error) {
    console.error("deleteTask failed", error);
    return { ok: false, message: "삭제하지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }

  revalidateTaskViews();
  return { ok: true };
}

/**
 * 칸반에서 카드를 옮긴 결과를 저장한다.
 * 옮긴 카드의 상태를 바꾸고, 대상 열의 순서를 orderedIds대로 다시 매긴다.
 */
export async function moveTask(input: MoveTaskInput): Promise<ActionResult> {
  const userId = await requireUserId();
  const parsed = moveTaskSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "잘못된 이동입니다. 새로고침 후 다시 시도해 주세요." };
  const { taskId, status, orderedIds } = parsed.data;

  try {
    await connectDB();
    const task = await Task.findOne({ _id: taskId, userId }, { weeklyPlanId: 1, status: 1 }).lean();
    if (!task) return { ok: false, message: NOT_FOUND };

    // 순서에 들어온 할 일이 모두 같은 주의 것인지 확인한다.
    const sameWeek = await Task.countDocuments({ _id: { $in: orderedIds }, userId, weeklyPlanId: task.weeklyPlanId });
    if (sameWeek !== orderedIds.length) {
      return { ok: false, message: "보드가 최신 상태가 아닙니다. 새로고침 후 다시 시도해 주세요." };
    }

    // 완료로 들어가면 완료 시각을 기록하고, 완료에서 나오면 지운다.
    const completedAt =
      status === "done" ? (task.status === "done" ? undefined : new Date()) : null;

    await Task.bulkWrite(
      orderedIds.map((id, index) => ({
        updateOne: {
          filter: { _id: id, userId },
          update: {
            $set:
              id === taskId
                ? { order: index, status, ...(completedAt !== undefined && { completedAt }) }
                : { order: index },
          },
        },
      })),
    );
  } catch (error) {
    console.error("moveTask failed", error);
    return { ok: false, message: SAVE_FAILED_MESSAGE };
  }

  revalidateTaskViews();
  return { ok: true };
}
