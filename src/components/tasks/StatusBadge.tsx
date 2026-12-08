import { TASK_STATUS_LABELS, type TaskStatus } from "@/lib/task-constants";

const STYLES: Record<TaskStatus, string> = {
  todo: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  doing: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200",
  done: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span className={`shrink-0 rounded px-1.5 py-0.5 text-xs font-medium ${STYLES[status]}`}>
      {TASK_STATUS_LABELS[status]}
    </span>
  );
}
