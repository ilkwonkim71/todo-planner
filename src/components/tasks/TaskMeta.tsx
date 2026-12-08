import { TASK_PRIORITY_LABELS, type TaskPriority, type TaskStatus } from "@/lib/task-constants";
import { isDueToday, isOverdue } from "@/lib/task-order";

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  high: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
  medium: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200",
  low: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200",
};

export function PriorityBadge({ priority }: { priority: TaskPriority | null }) {
  if (!priority) return null;
  return (
    <span className={`shrink-0 rounded px-1.5 py-0.5 text-xs font-medium ${PRIORITY_STYLES[priority]}`}>
      <span className="sr-only">우선순위 </span>
      {TASK_PRIORITY_LABELS[priority]}
    </span>
  );
}

/** 마감일 표시. 지났으면 빨간색, 오늘이면 주황색. today는 yyyy-MM-dd (서버에서 넘겨받는다). */
export function DueLabel({
  task,
  today,
}: {
  task: { status: TaskStatus; dueDate: string | null };
  today: string;
}) {
  if (!task.dueDate) return null;
  const [, month, day] = task.dueDate.split("-").map(Number);
  const overdue = isOverdue(task, today);
  const dueToday = isDueToday(task, today);
  const style = overdue
    ? "font-semibold text-red-600 dark:text-red-400"
    : dueToday
      ? "font-semibold text-amber-700 dark:text-amber-300"
      : "text-zinc-500";
  return (
    <span className={`shrink-0 text-xs ${style}`}>
      마감 {month}/{day}
      {overdue ? " · 지남" : dueToday ? " · 오늘" : ""}
    </span>
  );
}
