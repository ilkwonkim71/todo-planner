import { requireUserId } from "@/lib/auth/session";
import { connectDB } from "@/lib/db";
import { Goal } from "@/models/Goal";
import { WeeklyObjective } from "@/models/WeeklyObjective";
import { WeeklyPlan } from "@/models/WeeklyPlan";

export type ObjectiveView = {
  id: string;
  title: string;
  /** 연결된 1년 목표. 연결이 없거나 목표가 삭제됐으면 null. */
  goal: { id: string; title: string; year: number } | null;
};

export type WeekView = {
  weekStart: string;
  /** DB에 이 주의 계획이 아직 없으면 false. 첫 저장 때 만들어진다. */
  exists: boolean;
  memo: string;
  retrospective: string;
  objectives: ObjectiveView[];
};

export async function getWeekView(weekStart: string): Promise<WeekView> {
  const userId = await requireUserId();
  await connectDB();
  const plan = await WeeklyPlan.findOne({ userId, weekStart }).lean();
  if (!plan) return { weekStart, exists: false, memo: "", retrospective: "", objectives: [] };

  const objectives = await WeeklyObjective.find({ userId, weeklyPlanId: plan._id })
    .sort({ order: 1, createdAt: 1 })
    .lean();

  const goalIds = objectives.flatMap((o) => (o.goalId ? [o.goalId] : []));
  const goals = goalIds.length
    ? await Goal.find({ userId, _id: { $in: goalIds } }, { title: 1, year: 1 }).lean()
    : [];
  const goalById = new Map(goals.map((g) => [g._id.toString(), g]));

  return {
    weekStart,
    exists: true,
    memo: plan.memo ?? "",
    retrospective: plan.retrospective ?? "",
    objectives: objectives.map((o) => {
      const goal = o.goalId ? goalById.get(o.goalId.toString()) : undefined;
      return {
        id: o._id.toString(),
        title: o.title,
        goal: goal ? { id: goal._id.toString(), title: goal.title, year: goal.year } : null,
      };
    }),
  };
}
