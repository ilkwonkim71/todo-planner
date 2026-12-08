"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { saveWeeklyMemo } from "@/actions/weeklyPlans";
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

/**
 * 주간 메모. 입력이 멈추면 자동 저장한다.
 * 저장 요청은 한 번에 하나만 보내고, 그 사이 바뀐 내용은 이어서 저장한다 (순서 뒤바뀜 방지).
 */
export function MemoEditor({ weekStart, initialMemo }: { weekStart: string; initialMemo: string }) {
  const [value, setValue] = useState(initialMemo);
  const [status, setStatus] = useState<Status>("idle");

  const latestRef = useRef(initialMemo); // 화면의 최신 값
  const savedRef = useRef(initialMemo); // 서버에 저장된 값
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
      const res = await saveWeeklyMemo(weekStart, toSave).catch(() => ({ ok: false }) as const);
      savingRef.current = false;
      if (!res.ok) {
        setStatus("error");
        return;
      }
      savedRef.current = toSave;
    }
    setStatus("saved");
  }, [weekStart]);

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
      if (latest.current !== saved.current) void saveWeeklyMemo(weekStart, latest.current);
    };
  }, [weekStart]);

  return (
    <div className="flex flex-col gap-1">
      <textarea
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        onBlur={() => void flush()}
        maxLength={10000}
        rows={5}
        aria-label="주간 메모"
        placeholder="이번 주에 기억할 것, 일정, 다짐 등을 자유롭게 적어 보세요. 자동으로 저장됩니다."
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
