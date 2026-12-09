import { TASK_STATUS_LABELS, type TaskStatus } from "@/lib/task-constants";

const STYLES: Record<TaskStatus, string> = {
  todo: "border border-line bg-surface text-muted",
  doing: "bg-ink text-on-ink",
  done: "bg-success-soft text-success",
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${STYLES[status]}`}>
      {TASK_STATUS_LABELS[status]}
    </span>
  );
}
