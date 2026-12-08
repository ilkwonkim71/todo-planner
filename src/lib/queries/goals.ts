import type { Types } from "mongoose";
import { requireUserId } from "@/lib/auth/session";
import { connectDB } from "@/lib/db";
import type { ProgressCount } from "@/lib/progress";
import type { GoalHorizon } from "@/lib/task-constants";
import { Goal } from "@/models/Goal";
import { Task } from "@/models/Task";
import { WeeklyObjective } from "@/models/WeeklyObjective";

/** 화면에 넘기는 목표 데이터 (직렬화 가능한 평범한 객체). */
export type GoalView = {
  id: string;
  title: string;
  description: string;
  /** 1년 목표: 그 해. 3년 목표: 시작 연도. */
  year: number;
  horizon: GoalHorizon;
  /** 1년 목표가 속한 3년 목표 id */
  parentGoalId: string | null;
};

async function listGoals(horizon: GoalHorizon): Promise<GoalView[]> {
  const userId = await requireUserId();
  await connectDB();
  const docs = await Goal.find({ userId, horizon }).sort({ year: -1, createdAt: 1 }).lean();
  return docs.map((doc) => ({
    id: doc._id.toString(),
    title: doc.title,
    description: doc.description ?? "",
    year: doc.year,
    horizon: doc.horizon,
    parentGoalId: doc.parentGoalId ? doc.parentGoalId.toString() : null,
  }));
}

/** 1년 목표 전체. 연도는 최근 순, 같은 해에서는 만든 순서. */
export function listYearGoals() {
  return listGoals("1y");
}

/** 3년 목표 전체. */
export function listThreeYearGoals() {
  return listGoals("3y");
}

/**
 * 1년 목표별 진행 집계. 모든 주에 걸쳐, 그 목표에 연결된 주간 목표의 할 일을 센다.
 * 반환: 1년 목표 id → { total, done }
 */
export async function getYearGoalProgress(): Promise<Record<string, ProgressCount>> {
  const userId = await requireUserId();
  await connectDB();
  const objectives = await WeeklyObjective.find({ userId, goalId: { $ne: null } }, { goalId: 1 }).lean();
  if (objectives.length === 0) return {};

  const rows = await Task.aggregate<{ _id: Types.ObjectId; total: number; done: number }>([
    { $match: { userId, weeklyObjectiveId: { $in: objectives.map((o) => o._id) } } },
    {
      $group: {
        _id: "$weeklyObjectiveId",
        total: { $sum: 1 },
        done: { $sum: { $cond: [{ $eq: ["$status", "done"] }, 1, 0] } },
      },
    },
  ]);
  const byObjective = new Map(rows.map((r) => [r._id.toString(), r]));

  const result: Record<string, ProgressCount> = {};
  for (const objective of objectives) {
    const row = byObjective.get(objective._id.toString());
    if (!row || !objective.goalId) continue;
    const entry = (result[objective.goalId.toString()] ??= { total: 0, done: 0 });
    entry.total += row.total;
    entry.done += row.done;
  }
  return result;
}
