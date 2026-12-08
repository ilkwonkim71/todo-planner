"use client";

import type { ActionResult } from "@/lib/action-state";
import type { ObjectiveView } from "@/lib/queries/weeklyPlans";
import { TASK_PRIORITIES, TASK_PRIORITY_LABELS, type TaskPriority } from "@/lib/task-constants";
import { DAY_LABELS } from "@/lib/week";
import { FieldError, FormError, ghostButtonClass, inputClass, primaryButtonClass } from "../ui";
import { useFormAction } from "../useFormAction";

type Props = {
  action: (formData: FormData) => Promise<ActionResult>;
  objectives: ObjectiveView[];
  initial?: {
    title: string;
    weeklyObjectiveId: string | null;
    dayOfWeek: number | null;
    priority: TaskPriority | null;
    dueDate: string | null;
  };
  /** 새 할 일의 기본 요일 (예: 대시보드에서는 오늘). */
  defaultDayOfWeek?: number | null;
  submitLabel: string;
  onDone?: () => void;
  onCancel?: () => void;
};

export function TaskForm({ action, objectives, initial, defaultDayOfWeek, submitLabel, onDone, onCancel }: Props) {
  const { handleSubmit, pending, fieldErrors, formError } = useFormAction(action, {
    resetOnSuccess: !initial,
    onSuccess: onDone,
  });

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2" noValidate>
      <div className="flex flex-col gap-2 md:flex-row md:items-start">
        <label className="flex flex-1 flex-col gap-1 text-sm">
          <input
            name="title"
            defaultValue={initial?.title}
            maxLength={300}
            placeholder="할 일을 입력하세요"
            aria-label="할 일"
            aria-invalid={!!fieldErrors?.title}
            className={inputClass}
          />
          <FieldError messages={fieldErrors?.title} />
        </label>
        <div className="flex gap-1">
          <button type="submit" disabled={pending} className={primaryButtonClass}>
            {pending ? "저장 중…" : submitLabel}
          </button>
          {onCancel && (
            <button type="button" onClick={onCancel} disabled={pending} className={ghostButtonClass}>
              취소
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 text-sm">
        <select
          name="dayOfWeek"
          defaultValue={(initial ? initial.dayOfWeek : defaultDayOfWeek) ?? ""}
          aria-label="요일"
          className={`${inputClass} py-1.5`}
        >
          <option value="">요일 미정</option>
          {DAY_LABELS.map((label, i) => (
            <option key={label} value={i}>
              {label}요일
            </option>
          ))}
        </select>
        <select
          name="weeklyObjectiveId"
          defaultValue={initial?.weeklyObjectiveId ?? ""}
          aria-label="주간 목표"
          aria-invalid={!!fieldErrors?.weeklyObjectiveId}
          className={`${inputClass} max-w-56 py-1.5`}
        >
          <option value="">주간 목표와 연결 안 함</option>
          {objectives.map((o) => (
            <option key={o.id} value={o.id}>
              {o.title}
            </option>
          ))}
        </select>
        <select
          name="priority"
          defaultValue={initial?.priority ?? ""}
          aria-label="우선순위"
          aria-invalid={!!fieldErrors?.priority}
          className={`${inputClass} py-1.5`}
        >
          <option value="">우선순위 없음</option>
          {TASK_PRIORITIES.map((p) => (
            <option key={p} value={p}>
              우선순위 {TASK_PRIORITY_LABELS[p]}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-1.5">
          <span className="text-zinc-500">마감</span>
          <input
            type="date"
            name="dueDate"
            defaultValue={initial?.dueDate ?? ""}
            aria-label="마감일"
            aria-invalid={!!fieldErrors?.dueDate}
            className={`${inputClass} py-1`}
          />
        </label>
      </div>
      <FieldError messages={fieldErrors?.dueDate ?? fieldErrors?.priority ?? fieldErrors?.weeklyObjectiveId} />
      <FormError message={formError} />
    </form>
  );
}
