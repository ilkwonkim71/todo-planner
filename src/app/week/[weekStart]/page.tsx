import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createWeeklyObjective } from "@/actions/weeklyPlans";
import { MemoEditor } from "@/components/week/MemoEditor";
import { ObjectiveForm } from "@/components/week/ObjectiveForm";
import { ObjectiveItem } from "@/components/week/ObjectiveItem";
import { listYearGoals } from "@/lib/queries/goals";
import { getWeekView } from "@/lib/queries/weeklyPlans";
import { formatWeekRange, getWeekStart, isValidWeekStart, parseWeekStart, shiftWeek } from "@/lib/week";
import { MAX_OBJECTIVES_PER_WEEK } from "@/models/WeeklyObjective";

const RECOMMENDED_MIN_OBJECTIVES = 3;

export default function WeekPage({ params }: PageProps<"/week/[weekStart]">) {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-500">주간 계획을 불러오는 중…</p>}>
      <WeekContent params={params} />
    </Suspense>
  );
}

async function WeekContent({ params }: { params: PageProps<"/week/[weekStart]">["params"] }) {
  const { weekStart } = await params;
  if (!isValidWeekStart(weekStart)) notFound();

  await connection();
  const thisWeek = getWeekStart();
  const [week, goals] = await Promise.all([getWeekView(weekStart), listYearGoals()]);
  const year = parseWeekStart(weekStart)!.getFullYear();
  const objectiveCount = week.objectives.length;
  const isFull = objectiveCount >= MAX_OBJECTIVES_PER_WEEK;

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-zinc-500">
            {weekStart === thisWeek ? "이번 주" : weekStart < thisWeek ? "지난 주" : "다가오는 주"}
          </p>
          <h1 className="text-2xl font-bold">{formatWeekRange(weekStart)}</h1>
        </div>
        <nav aria-label="주 이동" className="flex gap-2 text-sm">
          <WeekLink href={`/week/${shiftWeek(weekStart, -1)}`}>← 이전 주</WeekLink>
          {weekStart !== thisWeek && <WeekLink href={`/week/${thisWeek}`}>이번 주</WeekLink>}
          <WeekLink href={`/week/${shiftWeek(weekStart, 1)}`}>다음 주 →</WeekLink>
        </nav>
      </header>

      <section aria-labelledby="objectives-heading" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 id="objectives-heading" className="text-lg font-semibold">
            주간 목표{" "}
            <span className="text-sm font-normal text-zinc-500">
              {objectiveCount}/{MAX_OBJECTIVES_PER_WEEK}
            </span>
          </h2>
          {objectiveCount < RECOMMENDED_MIN_OBJECTIVES && (
            <p className="text-xs text-zinc-500">
              한 주에 {RECOMMENDED_MIN_OBJECTIVES}~{MAX_OBJECTIVES_PER_WEEK}개를 권장합니다.
            </p>
          )}
        </div>

        {goals.length === 0 && (
          <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-950 dark:text-amber-200">
            아직 1년 목표가 없습니다.{" "}
            <Link href="/goals" className="underline">
              1년 목표를 먼저 만들면
            </Link>{" "}
            주간 목표를 연결할 수 있습니다.
          </p>
        )}

        {objectiveCount > 0 && (
          <ul className="flex flex-col gap-2">
            {week.objectives.map((objective) => (
              <ObjectiveItem key={objective.id} objective={objective} goals={goals} preferredYear={year} />
            ))}
          </ul>
        )}

        <div className="rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
          {isFull ? (
            <p className="text-sm text-zinc-500">
              주간 목표는 최대 {MAX_OBJECTIVES_PER_WEEK}개입니다. 새로 추가하려면 기존 목표를 정리해 주세요.
            </p>
          ) : (
            <ObjectiveForm
              action={createWeeklyObjective.bind(null, weekStart)}
              goals={goals}
              preferredYear={year}
              submitLabel="추가"
            />
          )}
        </div>
      </section>

      <section aria-labelledby="memo-heading" className="flex flex-col gap-2">
        <h2 id="memo-heading" className="text-lg font-semibold">
          주간 메모
        </h2>
        <MemoEditor key={weekStart} weekStart={weekStart} initialMemo={week.memo} />
      </section>

      <section className="rounded-lg border border-dashed border-zinc-300 p-6 text-sm text-zinc-500 dark:border-zinc-700">
        요일별 할 일 배치는 Phase 3에서 이곳에 추가됩니다.
      </section>
    </div>
  );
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
