import { requireUserId } from "@/lib/auth/session";
import { connectDB } from "@/lib/db";
import type { TaskPriority, TaskStatus } from "@/lib/task-constants";
import { Goal } from "@/models/Goal";
import { Task } from "@/models/Task";
import { WeeklyObjective } from "@/models/WeeklyObjective";
import { WeeklyPlan } from "@/models/WeeklyPlan";

export type TaskView = {
  id: string;
  title: string;
  status: TaskStatus;
  /** 0 = 월 … 6 = 일, null = 미지정 */
  dayOfWeek: number | null;
  order: number;
  priority: TaskPriority | null;
  /** 마감일 yyyy-MM-dd */
  dueDate: string | null;
  /** 연결 구조: 할 일 → 주간 목표 → 1년 목표 */
  objective: { id: string; title: string } | null;
  goal: { id: string; title: string } | null;
};

/** 그 주의 할 일 전체. 상태별 order 순서. */
export async function listWeekTasks(weekStart: string): Promise<TaskView[]> {
  const userId = await requireUserId();
  await connectDB();
  const plan = await WeeklyPlan.findOne({ userId, weekStart }, { _id: 1 }).lean();
  if (!plan) return [];

  const tasks = await Task.find({ userId, weeklyPlanId: plan._id }).sort({ order: 1, createdAt: 1 }).lean();

  const objectiveIds = tasks.flatMap((t) => (t.weeklyObjectiveId ? [t.weeklyObjectiveId] : []));
  const objectives = objectiveIds.length
    ? await WeeklyObjective.find({ userId, _id: { $in: objectiveIds } }, { title: 1, goalId: 1 }).lean()
    : [];

  const goalIds = objectives.flatMap((o) => (o.goalId ? [o.goalId] : []));
  const goals = goalIds.length ? await Goal.find({ userId, _id: { $in: goalIds } }, { title: 1 }).lean() : [];

  const objectiveById = new Map(objectives.map((o) => [o._id.toString(), o]));
  const goalById = new Map(goals.map((g) => [g._id.toString(), g]));

  return tasks.map((t) => {
    const objective = t.weeklyObjectiveId ? objectiveById.get(t.weeklyObjectiveId.toString()) : undefined;
    const goal = objective?.goalId ? goalById.get(objective.goalId.toString()) : undefined;
    return {
      id: t._id.toString(),
      title: t.title,
      status: t.status,
      dayOfWeek: t.dayOfWeek ?? null,
      order: t.order,
      priority: t.priority ?? null,
      dueDate: t.dueDate ?? null,
      objective: objective ? { id: objective._id.toString(), title: objective.title } : null,
      goal: goal ? { id: goal._id.toString(), title: goal.title } : null,
    };
  });
}
