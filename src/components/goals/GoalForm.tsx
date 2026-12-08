"use client";

import { useState, useTransition, type FormEvent } from "react";
import type { ActionResult } from "@/lib/action-state";
import { GOAL_YEAR_MAX, GOAL_YEAR_MIN } from "@/lib/schemas/goal";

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
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();
  const fieldErrors = result && !result.ok ? result.fieldErrors : undefined;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    startTransition(async () => {
      const res = await action(formData);
      setResult(res);
      if (res.ok) {
        if (!initial) form.reset(); // 새 목표 폼은 비운다
        onDone?.();
      }
    });
  }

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
            className="rounded-md border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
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
            className="rounded-md border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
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
          className="rounded-md border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900"
        />
        <FieldError messages={fieldErrors?.description} />
      </label>

      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {pending ? "저장 중…" : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={pending}
            className="rounded-md px-4 py-2 text-sm text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          >
            취소
          </button>
        )}
        {result && !result.ok && !result.fieldErrors && (
          <p role="alert" className="text-sm text-red-600">
            {result.message}
          </p>
        )}
      </div>
    </form>
  );
}

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages?.length) return null;
  return <span className="text-xs text-red-600">{messages[0]}</span>;
}
