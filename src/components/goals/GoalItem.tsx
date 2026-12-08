"use client";

import { useState, useTransition } from "react";
import { deleteGoal, updateGoal } from "@/actions/goals";
import type { GoalView } from "@/lib/queries/goals";
import { GoalForm } from "./GoalForm";

export function GoalItem({ goal }: { goal: GoalView }) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleting, startDelete] = useTransition();

  function handleDelete() {
    const ok = window.confirm(
      `"${goal.title}" 목표를 삭제할까요?\n이 목표에 연결된 주간 목표는 지워지지 않고 연결만 풀립니다.`,
    );
    if (!ok) return;
    setError(null);
    startDelete(async () => {
      const res = await deleteGoal(goal.id);
      if (!res.ok) setError(res.message);
    });
  }

  if (editing) {
    return (
      <li className="rounded-lg border border-zinc-300 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900">
        <GoalForm
          action={updateGoal.bind(null, goal.id)}
          initial={goal}
          defaultYear={goal.year}
          submitLabel="저장"
          onDone={() => setEditing(false)}
          onCancel={() => setEditing(false)}
        />
      </li>
    );
  }

  return (
    <li
      className={`rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 ${deleting ? "opacity-50" : ""}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="font-medium break-words">{goal.title}</h3>
          {goal.description ? (
            <p className="mt-1 whitespace-pre-wrap break-words text-sm text-zinc-600 dark:text-zinc-400">
              {goal.description}
            </p>
          ) : (
            <p className="mt-1 text-sm text-zinc-400">설명 없음</p>
          )}
        </div>
        <div className="flex shrink-0 gap-1 text-sm">
          <button
            type="button"
            onClick={() => setEditing(true)}
            disabled={deleting}
            className="rounded-md px-2 py-1 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            수정
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="rounded-md px-2 py-1 text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
          >
            {deleting ? "삭제 중…" : "삭제"}
          </button>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </li>
  );
}
