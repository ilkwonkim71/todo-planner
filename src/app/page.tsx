import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { format } from "date-fns";
import { createTask } from "@/actions/tasks";
import { ProgressBar } from "@/components/ProgressBar";
import { StatusBadge } from "@/components/tasks/StatusBadge";
import { TaskForm } from "@/components/tasks/TaskForm";
import { TaskItem } from "@/components/tasks/TaskItem";
import { summarizeWeek } from "@/lib/dashboard";
import { countProgress } from "@/lib/progress";
import { listYearGoals } from "@/lib/queries/goals";
import { listWeekTasks } from "@/lib/queries/tasks";
import { getWeekView } from "@/lib/queries/weeklyPlans";
import { TASK_STATUS_LABELS, TASK_STATUSES } from "@/lib/task-constants";
import { compareTasks, isOverdue } from "@/lib/task-order";
import { DAY_LABELS, formatWeekRange, getWeekStart, toDayIndex } from "@/lib/week";

const cardClass = "rounded-lg border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900";

export default function DashboardPage() {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-500">이번 주를 불러오는 중…</p>}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  await connection();
  const now = new Date();
  const today = format(now, "yyyy-MM-dd");
  const weekStart = getWeekStart(now);
  const todayIndex = toDayIndex(now);

  const [week, tasks, goals] = await Promise.all([
    getWeekView(weekStart),
    listWeekTasks(weekStart),
    listYearGoals(),
  ]);
  const summary = summarizeWeek(tasks, todayIndex);
  // 오늘 목록에 이미 나오는 할 일은 빼고, 마감이 지난 할 일을 따로 모은다.
  const overdue = tasks.filter((t) => isOverdue(t, today) && t.dayOfWeek !== todayIndex).sort(compareTasks);

  const steps = [
    { done: goals.length > 0, label: "1년 목표 정하기", href: "/goals" },
    { done: week.objectives.length > 0, label: "이번 주 목표 세우기", href: `/week/${weekStart}` },
    { done: tasks.length > 0, label: "할 일 만들기", href: `/week/${weekStart}` },
  ];
  const onboarding = steps.some((s) => !s.done);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-zinc-500">
            오늘 {format(now, "M월 d일")} ({DAY_LABELS[todayIndex]})
          </p>
          <h1 className="text-2xl font-bold">이번 주 · {formatWeekRange(weekStart)}</h1>
        </div>
        <div className="flex gap-3 text-sm">
          <Link href={`/week/${weekStart}`} className="underline">
            주간 계획
          </Link>
          <Link href={`/board/${weekStart}`} className="underline">
            칸반 보드
          </Link>
        </div>
      </header>

      {onboarding && (
        <section aria-labelledby="start-heading" className={`${cardClass} border-amber-300 dark:border-amber-800`}>
          <h2 id="start-heading" className="font-semibold">
            시작하기
          </h2>
          <p className="mt-1 text-sm text-zinc-500">1년 목표 → 이번 주 목표 → 할 일 순서로 연결해 보세요.</p>
          <ol className="mt-3 flex flex-col gap-1.5 text-sm">
            {steps.map((step, i) => (
              <li key={step.label} className="flex items-center gap-2">
                <span
                  aria-hidden
                  className={`flex size-5 items-center justify-center rounded-full text-xs ${step.done ? "bg-emerald-600 text-white" : "border border-zinc-400 text-zinc-500"}`}
                >
                  {step.done ? "✓" : i + 1}
                </span>
                {step.done ? (
                  <span className="text-zinc-400 line-through">
                    {step.label} <span className="sr-only">(완료)</span>
                  </span>
                ) : (
                  <Link href={step.href} className="underline">
                    {step.label}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}

      <section aria-label="이번 주 할 일 현황" className="flex flex-col gap-3">
        <div className="grid grid-cols-3 gap-3">
          {TASK_STATUSES.map((status) => (
            <Link
              key={status}
              href={`/board/${weekStart}`}
              className={`${cardClass} flex flex-col gap-1 hover:border-zinc-400 dark:hover:border-zinc-600`}
            >
              <StatusBadge status={status} />
              <span className="text-2xl font-bold tabular-nums">{summary.counts[status]}</span>
              <span className="sr-only">{TASK_STATUS_LABELS[status]} 개수</span>
            </Link>
          ))}
        </div>
        <ProgressBar label="주간 진행률" progress={countProgress(tasks)} />
      </section>

      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <section aria-labelledby="today-heading" className="flex flex-col gap-3">
          <h2 id="today-heading" className="text-lg font-semibold">
            오늘 할 일 <span className="text-sm font-normal text-zinc-500">{summary.today.length}개</span>
          </h2>
          <div className={cardClass}>
            <TaskForm
              action={createTask.bind(null, weekStart)}
              objectives={week.objectives}
              defaultDayOfWeek={todayIndex}
              submitLabel="추가"
            />
          </div>
          {summary.today.length === 0 ? (
            <p className="text-sm text-zinc-500">오늘로 정한 할 일이 없습니다.</p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {summary.today.map((task) => (
                <TaskItem key={task.id} task={task} objectives={week.objectives} today={today} />
              ))}
            </ul>
          )}

          {overdue.length > 0 && (
            <section aria-labelledby="overdue-heading" className="mt-2 flex flex-col gap-1.5">
              <h3 id="overdue-heading" className="text-sm font-semibold text-red-600 dark:text-red-400">
                마감이 지난 할 일 {overdue.length}개
              </h3>
              <ul className="flex flex-col gap-1.5">
                {overdue.map((task) => (
                  <TaskItem key={task.id} task={task} objectives={week.objectives} today={today} />
                ))}
              </ul>
            </section>
          )}

          {summary.unscheduledOpen.length > 0 && (
            <details className="mt-2">
              <summary className="cursor-pointer text-sm text-zinc-600 dark:text-zinc-400">
                요일을 정하지 않은 할 일 {summary.unscheduledOpen.length}개
              </summary>
              <ul className="mt-2 flex flex-col gap-1.5">
                {summary.unscheduledOpen.map((task) => (
                  <TaskItem key={task.id} task={task} objectives={week.objectives} today={today} />
                ))}
              </ul>
            </details>
          )}
        </section>

        <section aria-labelledby="objectives-heading" className="flex flex-col gap-3">
          <h2 id="objectives-heading" className="text-lg font-semibold">
            이번 주 목표 <span className="text-sm font-normal text-zinc-500">{week.objectives.length}개</span>
          </h2>
          {week.objectives.length === 0 ? (
            <p className="text-sm text-zinc-500">
              아직 이번 주 목표가 없습니다.{" "}
              <Link href={`/week/${weekStart}`} className="underline">
                주간 계획에서 세우기
              </Link>
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {week.objectives.map((objective) => (
                <li key={objective.id} className={`${cardClass} flex flex-col gap-2`}>
                  <div>
                    <p className="font-medium break-words">{objective.title}</p>
                    <p className="mt-0.5 text-xs text-zinc-500 break-words">
                      {objective.goal ? `↳ ${objective.goal.title}` : "1년 목표와 연결되지 않음"}
                    </p>
                  </div>
                  <ProgressBar
                    label="진행률"
                    progress={summary.byObjective[objective.id] ?? { total: 0, done: 0 }}
                    size="sm"
                  />
                </li>
              ))}
            </ul>
          )}
          {week.memo && (
            <div className={cardClass}>
              <h3 className="text-sm font-semibold">주간 메모</h3>
              <p className="mt-1 line-clamp-4 whitespace-pre-wrap break-words text-sm text-zinc-600 dark:text-zinc-400">
                {week.memo}
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
