import { progressPercent, type ProgressCount } from "@/lib/progress";

type Props = {
  label: string;
  progress: ProgressCount;
  size?: "sm" | "md";
};

/** 진행률 막대. 할 일이 없으면 "할 일 없음"으로 표시한다. */
export function ProgressBar({ label, progress, size = "md" }: Props) {
  const percent = progressPercent(progress);
  const height = size === "sm" ? "h-1.5" : "h-2.5";

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-2 text-xs text-zinc-500">
        <span>{label}</span>
        <span className="tabular-nums">
          {percent === null ? "할 일 없음" : `${percent}% (${progress.done}/${progress.total})`}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent ?? 0}
        aria-valuetext={percent === null ? "할 일 없음" : `${percent}%, ${progress.total}개 중 ${progress.done}개 완료`}
        className={`${height} w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800`}
      >
        <div
          className={`${height} rounded-full bg-emerald-500 transition-[width]`}
          style={{ width: `${percent ?? 0}%` }}
        />
      </div>
    </div>
  );
}
