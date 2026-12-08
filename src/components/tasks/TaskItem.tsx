"use client";

import { useState, useTransition } from "react";
import { deleteTask, updateTask } from "@/actions/tasks";
import type { TaskView } from "@/lib/queries/tasks";
import type { ObjectiveView } from "@/lib/queries/weeklyPlans";
import { dangerButtonClass, FormError, ghostButtonClass } from "../ui";
import { StatusBadge } from "./StatusBadge";
import { TaskChain } from "./TaskChain";
import { TaskForm } from "./TaskForm";

export function TaskItem({ task, objectives }: { task: TaskView; objectives: ObjectiveView[] }) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleting, startDelete] = useTransition();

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
      <li className="rounded-md border border-zinc-300 bg-white p-2 dark:border-zinc-700 dark:bg-zinc-900">
        <TaskForm
          action={updateTask.bind(null, task.id)}
          objectives={objectives}
          initial={{
            title: task.title,
            weeklyObjectiveId: task.objective?.id ?? null,
            dayOfWeek: task.dayOfWeek,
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
      className={`rounded-md border border-zinc-200 bg-white px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900 ${deleting ? "opacity-50" : ""}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2">
          <StatusBadge status={task.status} />
          <div className="min-w-0">
            <p className={`text-sm break-words ${task.status === "done" ? "text-zinc-400 line-through" : ""}`}>
              {task.title}
            </p>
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
