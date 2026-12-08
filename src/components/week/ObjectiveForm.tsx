"use client";

import type { ActionResult } from "@/lib/action-state";
import type { GoalView } from "@/lib/queries/goals";
import { FieldError, FormError, ghostButtonClass, inputClass, primaryButtonClass } from "../ui";
import { useFormAction } from "../useFormAction";
import { GoalPicker } from "./GoalPicker";

type Props = {
  action: (formData: FormData) => Promise<ActionResult>;
  goals: GoalView[];
  preferredYear: number;
  initial?: { title: string; goalId: string | null };
  submitLabel: string;
  disabled?: boolean;
  onDone?: () => void;
  onCancel?: () => void;
};

export function ObjectiveForm({
  action,
  goals,
  preferredYear,
  initial,
  submitLabel,
  disabled,
  onDone,
  onCancel,
}: Props) {
  const { handleSubmit, pending, fieldErrors, formError } = useFormAction(action, {
    resetOnSuccess: !initial,
    onSuccess: onDone,
  });

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2" noValidate>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
        <label className="flex flex-1 flex-col gap-1 text-sm">
          <span className="sr-only">주간 목표</span>
          <input
            name="title"
            defaultValue={initial?.title}
            maxLength={200}
            placeholder="예: 영어 스피킹 5회 연습"
            aria-label="주간 목표"
            aria-invalid={!!fieldErrors?.title}
            disabled={disabled}
            className={inputClass}
          />
          <FieldError messages={fieldErrors?.title} />
        </label>
        <div className="flex flex-col gap-1 text-sm sm:w-64">
          <GoalPicker
            goals={goals}
            preferredYear={preferredYear}
            defaultValue={initial?.goalId}
            invalid={!!fieldErrors?.goalId}
          />
          <FieldError messages={fieldErrors?.goalId} />
        </div>
        <button type="submit" disabled={pending || disabled} className={primaryButtonClass}>
          {pending ? "저장 중…" : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} disabled={pending} className={ghostButtonClass}>
            취소
          </button>
        )}
      </div>
      <FormError message={formError} />
    </form>
  );
}
