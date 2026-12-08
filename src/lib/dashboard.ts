import type { TaskPriority, TaskStatus } from "@/lib/task-constants";
import { compareTasks } from "@/lib/task-order";

type TaskLike = {
  id: string;
  status: TaskStatus;
  dayOfWeek: number | null;
  order: number;
  priority: TaskPriority | null;
  objective: { id: string } | null;
};

export type WeekSummary<T extends TaskLike> = {
  counts: Record<TaskStatus, number> & { total: number };
  /** 오늘 요일의 할 일. 진행 중 → 할 일 → 완료, 그 안에서 우선순위 순. */
  today: T[];
  /** 요일을 정하지 않았고 아직 끝나지 않은 할 일. */
  unscheduledOpen: T[];
  /** 주간 목표 id별 연결된 할 일 수. */
  byObjective: Record<string, { total: number; done: number }>;
};

export function summarizeWeek<T extends TaskLike>(tasks: T[], todayIndex: number | null): WeekSummary<T> {
  const counts = { todo: 0, doing: 0, done: 0, total: tasks.length };
  const byObjective: WeekSummary<T>["byObjective"] = {};

  for (const task of tasks) {
    counts[task.status] += 1;
    if (task.objective) {
      const entry = (byObjective[task.objective.id] ??= { total: 0, done: 0 });
      entry.total += 1;
      if (task.status === "done") entry.done += 1;
    }
  }

  return {
    counts,
    today: todayIndex === null ? [] : tasks.filter((t) => t.dayOfWeek === todayIndex).sort(compareTasks),
    unscheduledOpen: tasks.filter((t) => t.dayOfWeek === null && t.status !== "done").sort(compareTasks),
    byObjective,
  };
}

