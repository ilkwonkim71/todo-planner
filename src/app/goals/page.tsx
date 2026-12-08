import { Suspense } from "react";
import { connection } from "next/server";
import { createGoal } from "@/actions/goals";
import { GoalForm } from "@/components/goals/GoalForm";
import { GoalItem } from "@/components/goals/GoalItem";
import { listYearGoals, type GoalView } from "@/lib/queries/goals";

export default function GoalsPage() {
  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="text-2xl font-bold">1년 목표</h1>
        <p className="mt-1 text-sm text-zinc-500">
          올해 이루고 싶은 큰 방향을 적어 두세요. 주간 계획은 이 목표를 기준으로 세웁니다.
        </p>
      </header>

      <Suspense fallback={<p className="text-sm text-zinc-500">목표를 불러오는 중…</p>}>
        <GoalsSection />
      </Suspense>
    </div>
  );
}

async function GoalsSection() {
  await connection();
  const currentYear = new Date().getFullYear();
  const goals = await listYearGoals();
  const byYear = groupByYear(goals);

  return (
    <>
      <section className="rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-3 text-sm font-semibold">새 목표</h2>
        <GoalForm action={createGoal} defaultYear={currentYear} submitLabel="목표 추가" />
      </section>

      {byYear.length === 0 ? (
        <p className="rounded-lg border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-500 dark:border-zinc-700">
          아직 목표가 없습니다. 위에서 첫 1년 목표를 추가해 보세요.
        </p>
      ) : (
        byYear.map(([year, items]) => (
          <section key={year} aria-labelledby={`year-${year}`}>
            <h2 id={`year-${year}`} className="mb-3 text-lg font-semibold">
              {year}년 <span className="text-sm font-normal text-zinc-500">{items.length}개</span>
            </h2>
            <ul className="flex flex-col gap-3">
              {items.map((goal) => (
                <GoalItem key={goal.id} goal={goal} />
              ))}
            </ul>
          </section>
        ))
      )}
    </>
  );
}

/** 이미 연도 내림차순으로 정렬된 목록을 연도별로 묶는다. */
function groupByYear(goals: GoalView[]): [number, GoalView[]][] {
  const groups = new Map<number, GoalView[]>();
  for (const goal of goals) {
    const list = groups.get(goal.year) ?? [];
    list.push(goal);
    groups.set(goal.year, list);
  }
  return [...groups.entries()];
}
