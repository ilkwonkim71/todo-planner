"use client";

import type { ActionResult } from "@/lib/action-state";
import { GOAL_YEAR_MAX, GOAL_YEAR_MIN } from "@/lib/schemas/goal";
import { FieldError, FormError, ghostButtonClass, inputClass, primaryButtonClass } from "../ui";
import { useFormAction } from "../useFormAction";

type Props = {
  action: (formData: FormData) => Promise<ActionResult>;
  initial?: { title: string; description: string; year: number };
  defaultYear: number;
  submitLabel: string;
  /** 저장에 성공한 뒤 호출된다. */
  onDone?: () => void;
  onCancel?: () => void;
};

export function GoalForm({ action, initial, defaultYear, submitLabel, onDone, onCancel }: Props) {
  const { handleSubmit, pending, fieldErrors, formError } = useFormAction(action, {
    resetOnSuccess: !initial, // 새 목표 폼은 비운다
    onSuccess: onDone,
  });

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="flex flex-1 flex-col gap-1 text-sm">
          <span className="font-medium">목표</span>
          <input
            name="title"
            defaultValue={initial?.title}
            maxLength={200}
            placeholder="예: 영어로 기술 면접 보기"
            aria-invalid={!!fieldErrors?.title}
            className={inputClass}
          />
          <FieldError messages={fieldErrors?.title} />
        </label>
        <label className="flex flex-col gap-1 text-sm sm:w-28">
          <span className="font-medium">연도</span>
          <input
            name="year"
            type="number"
            min={GOAL_YEAR_MIN}
            max={GOAL_YEAR_MAX}
            defaultValue={initial?.year ?? defaultYear}
            aria-invalid={!!fieldErrors?.year}
            className={inputClass}
          />
          <FieldError messages={fieldErrors?.year} />
        </label>
      </div>

      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium">설명</span>
        <textarea
          name="description"
          defaultValue={initial?.description}
          maxLength={5000}
          rows={3}
          placeholder="왜 이 목표인지, 달성하면 어떤 모습인지 적어 보세요."
          aria-invalid={!!fieldErrors?.description}
          className={inputClass}
        />
        <FieldError messages={fieldErrors?.description} />
      </label>

      <div className="flex items-center gap-2">
        <button type="submit" disabled={pending} className={primaryButtonClass}>
          {pending ? "저장 중…" : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} disabled={pending} className={ghostButtonClass}>
            취소
          </button>
        )}
        <FormError message={formError} />
      </div>
    </form>
  );
}
