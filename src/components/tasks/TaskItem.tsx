"use client";

import { useState, useTransition } from "react";
import { deleteTask, updateTask } from "@/actions/tasks";
import type { TaskView } from "@/lib/queries/tasks";
import type { ObjectiveView } from "@/lib/queries/weeklyPlans";
import { isOverdue } from "@/lib/task-order";
import { dangerButtonClass, FormError, ghostButtonClass } from "../ui";
import { StatusBadge } from "./StatusBadge";
import { TaskChain } from "./TaskChain";
import { TaskForm } from "./TaskForm";
import { DueLabel, PriorityBadge } from "./TaskMeta";

type Props = {
  task: TaskView;
  objectives: ObjectiveView[];
  /** 오늘 날짜 yyyy-MM-dd (마감일 지남 표시용, 서버에서 넘겨받는다). */
  today: string;
};

export function TaskItem({ task, objectives, today }: Props) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleting, startDelete] = useTransition();
  const overdue = isOverdue(task, today);

  function handleDelete() {
    if (!window.confirm(`"${task.title}" 할 일을 삭제할까요?`)) return;
    setError(null);
    startDelete(async () => {
      const res = await deleteTask(task.id);
      if (!res.ok) setError(res.message);
    });
  }

  if (editing) {
    return (
      <li className="rounded-xl border border-line bg-surface p-3 shadow-card-hover">
        <TaskForm
          action={updateTask.bind(null, task.id)}
          objectives={objectives}
          initial={{
            title: task.title,
            weeklyObjectiveId: task.objective?.id ?? null,
            dayOfWeek: task.dayOfWeek,
            priority: task.priority,
            dueDate: task.dueDate,
          }}
          submitLabel="저장"
          onDone={() => setEditing(false)}
          onCancel={() => setEditing(false)}
        />
      </li>
    );
  }

  return (
    <li
      className={`rounded-xl border bg-surface px-4 py-3 shadow-card transition-shadow duration-200 hover:shadow-card-hover ${overdue ? "border-danger/40" : "border-line-soft"} ${deleting ? "opacity-50" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <StatusBadge status={task.status} />
          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <p
                className={`font-medium break-words ${task.status === "done" ? "text-muted line-through" : "text-ink"}`}
              >
                {task.title}
              </p>
              <PriorityBadge priority={task.priority} />
              <DueLabel task={task} today={today} />
            </div>
            <TaskChain task={task} />
          </div>
        </div>
        <div className="flex shrink-0 gap-1">
          <button type="button" onClick={() => setEditing(true)} disabled={deleting} className={ghostButtonClass}>
            수정
          </button>
          <button type="button" onClick={handleDelete} disabled={deleting} className={dangerButtonClass}>
            {deleting ? "삭제 중…" : "삭제"}
          </button>
        </div>
      </div>
      <FormError message={error} />
    </li>
  );
}
