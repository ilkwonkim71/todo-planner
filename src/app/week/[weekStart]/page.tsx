import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { format } from "date-fns";
import { createWeeklyObjective, saveWeeklyMemo, saveWeeklyRetrospective } from "@/actions/weeklyPlans";
import { ProgressBar } from "@/components/ProgressBar";
import { WeekTasks } from "@/components/tasks/WeekTasks";
import { ObjectiveForm } from "@/components/week/ObjectiveForm";
import { ObjectiveItem } from "@/components/week/ObjectiveItem";
import { WeekNav, weekRelativeLabel } from "@/components/week/WeekNav";
import { WeeklyTextEditor } from "@/components/week/WeeklyTextEditor";
import { countProgress } from "@/lib/progress";
import { listYearGoals } from "@/lib/queries/goals";
import { listWeekTasks } from "@/lib/queries/tasks";
import { getWeekView } from "@/lib/queries/weeklyPlans";
import { formatWeekRange, getWeekStart, isValidWeekStart, parseWeekStart, toDayIndex } from "@/lib/week";
import { MAX_OBJECTIVES_PER_WEEK } from "@/models/WeeklyObjective";

const RECOMMENDED_MIN_OBJECTIVES = 3;

export default function WeekPage({ params }: PageProps<"/week/[weekStart]">) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">주간 계획을 불러오는 중…</p>}>
      <WeekContent params={params} />
    </Suspense>
  );
}

async function WeekContent({ params }: { params: PageProps<"/week/[weekStart]">["params"] }) {
  const { weekStart } = await params;
  if (!isValidWeekStart(weekStart)) notFound();

  await connection();
  const now = new Date();
  const today = format(now, "yyyy-MM-dd");
  const thisWeek = getWeekStart(now);
  const [week, goals, tasks] = await Promise.all([
    getWeekView(weekStart),
    listYearGoals(),
    listWeekTasks(weekStart),
  ]);
  const year = parseWeekStart(weekStart)!.getFullYear();
  const objectiveCount = week.objectives.length;
  const isFull = objectiveCount >= MAX_OBJECTIVES_PER_WEEK;

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-muted">{weekRelativeLabel(weekStart, thisWeek)}</p>
            <h1 className="text-[26px] leading-8 font-bold tracking-tight">{formatWeekRange(weekStart)}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href={`/board/${weekStart}`} className="text-sm font-semibold underline underline-offset-4 hover:text-muted">
              칸반 보드로 보기
            </Link>
            <WeekNav basePath="/week" weekStart={weekStart} thisWeek={thisWeek} />
          </div>
        </div>
        <ProgressBar label="주간 진행률" progress={countProgress(tasks)} />
      </header>

      <section aria-labelledby="objectives-heading" className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 id="objectives-heading" className="text-[22px] leading-7 font-semibold tracking-tight">
            주간 목표{" "}
            <span className="text-sm font-normal text-muted">
              {objectiveCount}/{MAX_OBJECTIVES_PER_WEEK}
            </span>
          </h2>
          {objectiveCount < RECOMMENDED_MIN_OBJECTIVES && (
            <p className="text-xs text-muted">
              한 주에 {RECOMMENDED_MIN_OBJECTIVES}~{MAX_OBJECTIVES_PER_WEEK}개를 권장합니다.
            </p>
          )}
        </div>

        {goals.length === 0 && (
          <p className="rounded-xl bg-warning-soft px-4 py-3 text-sm text-ink">
            아직 1년 목표가 없습니다.{" "}
            <Link href="/goals" className="font-semibold underline underline-offset-4 hover:text-muted">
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

        <div className="rounded-2xl border border-line-soft bg-surface p-4 shadow-search">
          {isFull ? (
            <p className="text-sm text-muted">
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

      <section aria-labelledby="tasks-heading" className="flex flex-col gap-3">
        <h2 id="tasks-heading" className="text-[22px] leading-7 font-semibold tracking-tight">
          요일별 할 일 <span className="text-sm font-normal text-muted">{tasks.length}개</span>
        </h2>
        <WeekTasks
          weekStart={weekStart}
          tasks={tasks}
          objectives={week.objectives}
          todayIndex={weekStart === thisWeek ? toDayIndex(now) : null}
          today={today}
        />
      </section>

      <section aria-labelledby="memo-heading" className="flex flex-col gap-2">
        <h2 id="memo-heading" className="text-[22px] leading-7 font-semibold tracking-tight">
          주간 메모
        </h2>
        <WeeklyTextEditor
          key={`memo-${weekStart}`}
          weekStart={weekStart}
          initialText={week.memo}
          save={saveWeeklyMemo}
          label="주간 메모"
          placeholder="이번 주에 기억할 것, 일정, 다짐 등을 자유롭게 적어 보세요. 자동으로 저장됩니다."
        />
      </section>

      <section aria-labelledby="retro-heading" className="flex flex-col gap-2">
        <h2 id="retro-heading" className="text-[22px] leading-7 font-semibold tracking-tight">
          주간 회고
        </h2>
        <p className="text-xs text-muted">
          주말에 이번 주를 돌아보세요. 잘된 점, 아쉬운 점, 다음 주에 바꿀 점을 적으면 좋습니다.
        </p>
        <WeeklyTextEditor
          key={`retro-${weekStart}`}
          weekStart={weekStart}
          initialText={week.retrospective}
          save={saveWeeklyRetrospective}
          label="주간 회고"
          placeholder={"잘된 점:\n아쉬운 점:\n다음 주에 바꿀 점:"}
          rows={6}
        />
      </section>
    </div>
  );
}
