"use client";

import { useState, useTransition, type FormEvent } from "react";
import type { ActionResult } from "@/lib/action-state";

type Options = {
  /** 성공 시 폼을 비울지 여부 (새 항목 추가 폼). */
  resetOnSuccess?: boolean;
  onSuccess?: () => void;
};

/**
 * 서버 액션을 폼 제출에 연결한다.
 * React의 `<form action>`과 달리 실패했을 때 입력값을 지우지 않는다.
 */
export function useFormAction(
  action: (formData: FormData) => Promise<ActionResult>,
  { resetOnSuccess = false, onSuccess }: Options = {},
) {
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    startTransition(async () => {
      const res = await action(formData);
      setResult(res);
      if (res.ok) {
        if (resetOnSuccess) form.reset();
        onSuccess?.();
      }
    });
  }

  const fieldErrors = result && !result.ok ? result.fieldErrors : undefined;
  const formError = result && !result.ok && !result.fieldErrors ? result.message : null;

  return { handleSubmit, pending, fieldErrors, formError };
}
