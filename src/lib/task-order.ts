import type { TaskPriority, TaskStatus } from "@/lib/task-constants";

type Sortable = {
  status: TaskStatus;
  priority: TaskPriority | null;
  order: number;
};

const STATUS_RANK: Record<TaskStatus, number> = { doing: 0, todo: 1, done: 2 };
const PRIORITY_RANK: Record<TaskPriority, number> = { high: 0, medium: 1, low: 2 };
const NO_PRIORITY_RANK = 3;

/** 목록 정렬: 진행 중 → 할 일 → 완료, 같은 상태 안에서는 우선순위 높은 순, 그다음 수동 순서. */
export function compareTasks(a: Sortable, b: Sortable): number {
  return (
    STATUS_RANK[a.status] - STATUS_RANK[b.status] ||
    (a.priority ? PRIORITY_RANK[a.priority] : NO_PRIORITY_RANK) -
      (b.priority ? PRIORITY_RANK[b.priority] : NO_PRIORITY_RANK) ||
    a.order - b.order
  );
}

/** 마감일(yyyy-MM-dd)이 오늘보다 앞이고 아직 끝나지 않았으면 true. */
export function isOverdue(task: { status: TaskStatus; dueDate: string | null }, today: string): boolean {
  return task.status !== "done" && task.dueDate !== null && task.dueDate < today;
}

/** 마감일이 오늘인지. */
export function isDueToday(task: { status: TaskStatus; dueDate: string | null }, today: string): boolean {
  return task.status !== "done" && task.dueDate === today;
}
