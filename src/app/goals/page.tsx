import { Suspense } from "react";
import { connection } from "next/server";
import { createGoal } from "@/actions/goals";
import { GoalForm } from "@/components/goals/GoalForm";
import { GoalItem } from "@/components/goals/GoalItem";
import { sumProgress, type ProgressCount } from "@/lib/progress";
import { getYearGoalProgress, listThreeYearGoals, listYearGoals, type GoalView } from "@/lib/queries/goals";

const cardClass = "rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900";
const EMPTY: ProgressCount = { total: 0, done: 0 };

export default function GoalsPage() {
  return (
    <div className="flex flex-col gap-8">
      <header>
        <h1 className="text-2xl font-bold">목표</h1>
        <p className="mt-1 text-sm text-zinc-500">
          3년 목표로 큰 방향을 잡고, 1년 목표로 나눠 보세요. 주간 계획은 1년 목표를 기준으로 세웁니다.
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
  const [threeYearGoals, yearGoals, progress] = await Promise.all([
    listThreeYearGoals(),
    listYearGoals(),
    getYearGoalProgress(),
  ]);

  const titleById = new Map(threeYearGoals.map((g) => [g.id, g.title]));
  const childrenOf = (id: string) => yearGoals.filter((g) => g.parentGoalId === id);

  return (
    <>
      <section aria-labelledby="three-year-heading" className="flex flex-col gap-3">
        <h2 id="three-year-heading" className="text-lg font-semibold">
          3년 목표 <span className="text-sm font-normal text-zinc-500">{threeYearGoals.length}개</span>
        </h2>
        {threeYearGoals.length > 0 && (
          <ul className="flex flex-col gap-3">
            {threeYearGoals.map((goal) => {
              const children = childrenOf(goal.id);
              return (
                <GoalItem
                  key={goal.id}
                  goal={goal}
                  progress={sumProgress(children.map((c) => progress[c.id] ?? EMPTY))}
                  related={children.map((c) => c.title)}
                  threeYearGoals={threeYearGoals}
                />
              );
            })}
          </ul>
        )}
        <details className={cardClass}>
          <summary className="cursor-pointer text-sm font-semibold">새 3년 목표</summary>
          <div className="mt-3">
            <GoalForm
              action={createGoal.bind(null, "3y")}
              horizon="3y"
              defaultYear={currentYear}
              submitLabel="3년 목표 추가"
            />
          </div>
        </details>
      </section>

      <section aria-labelledby="year-heading" className="flex flex-col gap-3">
        <h2 id="year-heading" className="text-lg font-semibold">
          1년 목표 <span className="text-sm font-normal text-zinc-500">{yearGoals.length}개</span>
        </h2>
        <div className={cardClass}>
          <h3 className="mb-3 text-sm font-semibold">새 1년 목표</h3>
          <GoalForm
            action={createGoal.bind(null, "1y")}
            horizon="1y"
            defaultYear={currentYear}
            threeYearGoals={threeYearGoals}
            submitLabel="목표 추가"
          />
        </div>

        {yearGoals.length === 0 ? (
          <p className="rounded-lg border border-dashed border-zinc-300 p-6 text-center text-sm text-zinc-500 dark:border-zinc-700">
            아직 1년 목표가 없습니다. 위에서 첫 1년 목표를 추가해 보세요.
          </p>
        ) : (
          groupByYear(yearGoals).map(([year, items]) => (
            <section key={year} aria-labelledby={`year-${year}`}>
              <h3 id={`year-${year}`} className="mb-3 font-semibold">
                {year}년 <span className="text-sm font-normal text-zinc-500">{items.length}개</span>
              </h3>
              <ul className="flex flex-col gap-3">
                {items.map((goal) => {
                  const parentTitle = goal.parentGoalId ? titleById.get(goal.parentGoalId) : undefined;
                  return (
                    <GoalItem
                      key={goal.id}
                      goal={goal}
                      progress={progress[goal.id] ?? EMPTY}
                      related={parentTitle ? [parentTitle] : []}
                      threeYearGoals={threeYearGoals}
                    />
                  );
                })}
              </ul>
            </section>
          ))
        )}
      </section>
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
