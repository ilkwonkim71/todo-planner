"use client";

import { useState, useTransition } from "react";
import { deleteWeeklyObjective, updateWeeklyObjective } from "@/actions/weeklyPlans";
import type { GoalView } from "@/lib/queries/goals";
import type { ObjectiveView } from "@/lib/queries/weeklyPlans";
import { dangerButtonClass, FormError, ghostButtonClass } from "../ui";
import { ObjectiveForm } from "./ObjectiveForm";

type Props = {
  objective: ObjectiveView;
  goals: GoalView[];
  preferredYear: number;
};

export function ObjectiveItem({ objective, goals, preferredYear }: Props) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleting, startDelete] = useTransition();

  function handleDelete() {
    const ok = window.confirm(
      `"${objective.title}" 주간 목표를 삭제할까요?\n연결된 할 일은 지워지지 않고 연결만 풀립니다.`,
    );
    if (!ok) return;
    setError(null);
    startDelete(async () => {
      const res = await deleteWeeklyObjective(objective.id);
      if (!res.ok) setError(res.message);
    });
  }

  if (editing) {
    return (
      <li className="rounded-2xl border border-line bg-surface p-4 shadow-card-hover">
        <ObjectiveForm
          action={updateWeeklyObjective.bind(null, objective.id)}
          goals={goals}
          preferredYear={preferredYear}
          initial={{ title: objective.title, goalId: objective.goal?.id ?? null }}
          submitLabel="저장"
          onDone={() => setEditing(false)}
          onCancel={() => setEditing(false)}
        />
      </li>
    );
  }

  return (
    <li
      className={`rounded-2xl border border-line-soft bg-surface px-5 py-4 shadow-card ${deleting ? "opacity-50" : ""}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-medium break-words">{objective.title}</p>
          <p className="mt-0.5 text-xs text-muted">
            {objective.goal ? (
              <>
                ↳ {objective.goal.year}년 목표: <span className="font-medium text-ink">{objective.goal.title}</span>
              </>
            ) : (
              "1년 목표와 연결되지 않음"
            )}
          </p>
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
