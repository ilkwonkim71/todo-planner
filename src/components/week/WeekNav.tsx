import Link from "next/link";
import { shiftWeek } from "@/lib/week";

type Props = {
  /** 이동할 경로 앞부분. 예: "/week", "/board" */
  basePath: string;
  weekStart: string;
  thisWeek: string;
};

/** 이전 주 / 이번 주 / 다음 주 이동 링크. */
export function WeekNav({ basePath, weekStart, thisWeek }: Props) {
  return (
    <nav aria-label="주 이동" className="flex gap-2 text-sm">
      <WeekLink href={`${basePath}/${shiftWeek(weekStart, -1)}`}>← 이전 주</WeekLink>
      {weekStart !== thisWeek && <WeekLink href={`${basePath}/${thisWeek}`}>이번 주</WeekLink>}
      <WeekLink href={`${basePath}/${shiftWeek(weekStart, 1)}`}>다음 주 →</WeekLink>
    </nav>
  );
}

export function weekRelativeLabel(weekStart: string, thisWeek: string) {
  if (weekStart === thisWeek) return "이번 주";
  return weekStart < thisWeek ? "지난 주" : "다가오는 주";
}

function WeekLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="rounded-md border border-zinc-300 px-3 py-1.5 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
    >
      {children}
    </Link>
  );
}
