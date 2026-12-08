"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ActionResult } from "@/lib/action-state";
import { inputClass } from "../ui";

const AUTOSAVE_DELAY_MS = 800;

type Status = "idle" | "dirty" | "saving" | "saved" | "error";

const STATUS_TEXT: Record<Status, string> = {
  idle: "",
  dirty: "입력 중…",
  saving: "저장 중…",
  saved: "저장됨",
  error: "저장하지 못했습니다.",
};

type Props = {
  weekStart: string;
  initialText: string;
  /** 저장 서버 액션 (주간 메모, 주간 회고 등) */
  save: (weekStart: string, text: string) => Promise<ActionResult>;
  label: string;
  placeholder: string;
  rows?: number;
};

/**
 * 주간 메모·회고 입력. 입력이 멈추면 자동 저장한다.
 * 저장 요청은 한 번에 하나만 보내고, 그 사이 바뀐 내용은 이어서 저장한다 (순서 뒤바뀜 방지).
 */
export function WeeklyTextEditor({ weekStart, initialText, save, label, placeholder, rows = 5 }: Props) {
  const [value, setValue] = useState(initialText);
  const [status, setStatus] = useState<Status>("idle");

  const latestRef = useRef(initialText); // 화면의 최신 값
  const savedRef = useRef(initialText); // 서버에 저장된 값
  const savingRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flush = useCallback(async () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (savingRef.current) return; // 진행 중인 저장이 끝나면 아래 반복문이 이어서 저장한다

    while (latestRef.current !== savedRef.current) {
      const toSave = latestRef.current;
      savingRef.current = true;
      setStatus("saving");
      const res = await save(weekStart, toSave).catch(() => ({ ok: false }) as const);
      savingRef.current = false;
      if (!res.ok) {
        setStatus("error");
        return;
      }
      savedRef.current = toSave;
    }
    setStatus("saved");
  }, [weekStart, save]);

  function handleChange(next: string) {
    setValue(next);
    latestRef.current = next;
    setStatus("dirty");
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => void flush(), AUTOSAVE_DELAY_MS);
  }

  // 저장 안 된 내용이 있을 때 탭을 닫으려 하면 경고한다.
  useEffect(() => {
    function onBeforeUnload(event: BeforeUnloadEvent) {
      if (latestRef.current !== savedRef.current) event.preventDefault();
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, []);

  // 다른 화면으로 이동할 때 남은 내용을 저장한다.
  useEffect(() => {
    const latest = latestRef;
    const saved = savedRef;
    const timer = timerRef;
    return () => {
      if (timer.current) clearTimeout(timer.current);
      if (latest.current !== saved.current) void save(weekStart, latest.current);
    };
  }, [weekStart, save]);

  return (
    <div className="flex flex-col gap-1">
      <textarea
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        onBlur={() => void flush()}
        maxLength={10000}
        rows={rows}
        aria-label={label}
        placeholder={placeholder}
        className={inputClass}
      />
      <div className="flex h-5 items-center gap-2 text-xs" aria-live="polite">
        <span className={status === "error" ? "text-red-600" : "text-zinc-500"}>{STATUS_TEXT[status]}</span>
        {status === "error" && (
          <button type="button" onClick={() => void flush()} className="text-zinc-700 underline dark:text-zinc-300">
            다시 시도
          </button>
        )}
      </div>
    </div>
  );
}
