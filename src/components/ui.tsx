/** 여러 폼에서 같이 쓰는 작은 UI 조각과 클래스. 디자인 기준은 DESIGN.md. */

/** 카드: 흰 배경, 큰 라운드, 옅은 그림자. */
export const cardClass = "rounded-2xl border border-line-soft bg-surface p-5 shadow-card";

export const inputClass =
  "rounded-lg border border-line bg-surface px-3 py-2.5 text-ink placeholder:text-faint transition-colors duration-150 hover:border-line-strong focus:border-ink focus:outline-none focus:ring-1 focus:ring-ink aria-[invalid=true]:border-danger aria-[invalid=true]:bg-danger-soft disabled:cursor-not-allowed disabled:opacity-60";

/** 화면에서 가장 중요한 행동 하나에만 쓰는 코랄 버튼. */
export const primaryButtonClass =
  "inline-flex shrink-0 items-center justify-center rounded-lg bg-brand px-5 py-2 text-base font-semibold text-white transition duration-150 ease-standard hover:bg-brand-hover active:scale-[0.96] active:bg-brand-active disabled:cursor-not-allowed disabled:bg-line disabled:text-surface disabled:active:scale-100";

export const ghostButtonClass =
  "rounded-lg px-3 py-1.5 text-sm font-semibold text-ink underline-offset-4 transition-colors duration-150 hover:bg-surface-muted hover:underline disabled:cursor-not-allowed disabled:opacity-50";

export const dangerButtonClass =
  "rounded-lg px-3 py-1.5 text-sm font-semibold text-danger transition-colors duration-150 hover:bg-danger-soft disabled:cursor-not-allowed disabled:opacity-50";

export function FieldError({ messages }: { messages?: string[] }) {
  if (!messages?.length) return null;
  return <span className="text-xs font-medium text-danger">{messages[0]}</span>;
}

export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm font-medium text-danger">
      {message}
    </p>
  );
}
