"use client";

import { useState, useTransition } from "react";
import { deleteGoal, updateGoal } from "@/actions/goals";
import type { ProgressCount } from "@/lib/progress";
import type { GoalView } from "@/lib/queries/goals";
import { ProgressBar } from "../ProgressBar";
import { dangerButtonClass, FormError, ghostButtonClass } from "../ui";
import { GoalForm } from "./GoalForm";

type Props = {
  goal: GoalView;
  progress: ProgressCount;
  /** 1년 목표: 연결된 3년 목표 제목. 3년 목표: 연결된 1년 목표 제목들. */
  related: string[];
  threeYearGoals: GoalView[];
};

export function GoalItem({ goal, progress, related, threeYearGoals }: Props) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleting, startDelete] = useTransition();
  const isThreeYear = goal.horizon === "3y";

  function handleDelete() {
    const ok = window.confirm(
      isThreeYear
        ? `"${goal.title}" 3년 목표를 삭제할까요?\n연결된 1년 목표는 지워지지 않고 연결만 풀립니다.`
        : `"${goal.title}" 목표를 삭제할까요?\n이 목표에 연결된 주간 목표는 지워지지 않고 연결만 풀립니다.`,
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
      <li className="rounded-2xl border border-line bg-surface p-5 shadow-card-hover">
        <GoalForm
          action={updateGoal.bind(null, goal.id)}
          horizon={goal.horizon}
          initial={goal}
          defaultYear={goal.year}
          threeYearGoals={threeYearGoals}
          submitLabel="저장"
          onDone={() => setEditing(false)}
          onCancel={() => setEditing(false)}
        />
      </li>
    );
  }

  return (
    <li
      className={`flex flex-col gap-3 rounded-2xl border border-line-soft bg-surface p-5 shadow-card ${deleting ? "opacity-50" : ""}`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold tracking-tight break-words">
            {goal.title}
            {isThreeYear && (
              <span className="ml-2 text-xs font-normal text-muted">
                {goal.year}–{goal.year + 2}
              </span>
            )}
          </h3>
          {!isThreeYear && related.length > 0 && (
            <p className="mt-0.5 text-xs text-muted">↑ 3년 목표: {related[0]}</p>
          )}
          {goal.description ? (
            <p className="mt-1 whitespace-pre-wrap break-words text-sm text-muted">
              {goal.description}
            </p>
          ) : (
            <p className="mt-1 text-sm text-muted">설명 없음</p>
          )}
          {isThreeYear && (
            <p className="mt-1 text-xs text-muted">
              {related.length > 0 ? `연결된 1년 목표: ${related.join(", ")}` : "연결된 1년 목표 없음"}
            </p>
          )}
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
      <ProgressBar
        label={isThreeYear ? "연결된 1년 목표의 할 일 진행률" : "연결된 할 일 진행률 (전체 주)"}
        progress={progress}
        size="sm"
      />
      <FormError message={error} />
    </li>
  );
}
