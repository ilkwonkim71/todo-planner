import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { format } from "date-fns";
import { createTask } from "@/actions/tasks";
import { ProgressBar } from "@/components/ProgressBar";
import { StatusBadge } from "@/components/tasks/StatusBadge";
import { TaskForm } from "@/components/tasks/TaskForm";
import { TaskItem } from "@/components/tasks/TaskItem";
import { cardClass } from "@/components/ui";
import { summarizeWeek } from "@/lib/dashboard";
import { countProgress } from "@/lib/progress";
import { listYearGoals } from "@/lib/queries/goals";
import { listWeekTasks } from "@/lib/queries/tasks";
import { getWeekView } from "@/lib/queries/weeklyPlans";
import { TASK_STATUS_LABELS, TASK_STATUSES } from "@/lib/task-constants";
import { compareTasks, isOverdue } from "@/lib/task-order";
import { DAY_LABELS, formatWeekRange, getWeekStart, toDayIndex } from "@/lib/week";

export default function DashboardPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">이번 주를 불러오는 중…</p>}>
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
    <div className="flex flex-col gap-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">
            오늘 {format(now, "M월 d일")} ({DAY_LABELS[todayIndex]})
          </p>
          <h1 className="text-[26px] leading-8 font-bold tracking-tight">이번 주 · {formatWeekRange(weekStart)}</h1>
        </div>
        <div className="flex gap-3 text-sm">
          <Link href={`/week/${weekStart}`} className="font-semibold underline underline-offset-4 hover:text-muted">
            주간 계획
          </Link>
          <Link href={`/board/${weekStart}`} className="font-semibold underline underline-offset-4 hover:text-muted">
            칸반 보드
          </Link>
        </div>
      </header>

      {onboarding && (
        <section aria-labelledby="start-heading" className="rounded-2xl bg-brand-soft p-6">
          <h2 id="start-heading" className="text-lg font-semibold">
            시작하기
          </h2>
          <p className="mt-1 text-sm text-muted">1년 목표 → 이번 주 목표 → 할 일 순서로 연결해 보세요.</p>
          <ol className="mt-3 flex flex-col gap-2 text-sm">
            {steps.map((step, i) => (
              <li key={step.label} className="flex items-center gap-2">
                <span
                  aria-hidden
                  className={`flex size-6 items-center justify-center rounded-full text-xs ${step.done ? "bg-ink text-on-ink" : "border border-line-strong bg-surface text-muted"}`}
                >
                  {step.done ? "✓" : i + 1}
                </span>
                {step.done ? (
                  <span className="text-muted line-through">
                    {step.label} <span className="sr-only">(완료)</span>
                  </span>
                ) : (
                  <Link href={step.href} className="font-semibold underline underline-offset-4 hover:text-muted">
                    {step.label}
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </section>
      )}

      <section aria-label="이번 주 할 일 현황" className="flex flex-col gap-5">
        <div className="grid grid-cols-3 gap-4">
          {TASK_STATUSES.map((status) => (
            <Link
              key={status}
              href={`/board/${weekStart}`}
              className={`${cardClass} flex flex-col items-start gap-3 transition-shadow duration-200 hover:shadow-card-hover`}
            >
              <StatusBadge status={status} />
              <span className="text-[32px] leading-10 font-extrabold tracking-tight tabular-nums">{summary.counts[status]}</span>
              <span className="sr-only">{TASK_STATUS_LABELS[status]} 개수</span>
            </Link>
          ))}
        </div>
        <ProgressBar label="주간 진행률" progress={countProgress(tasks)} />
      </section>

      <div className="grid gap-10 lg:grid-cols-[3fr_2fr]">
        <section aria-labelledby="today-heading" className="flex flex-col gap-3">
          <h2 id="today-heading" className="text-[22px] leading-7 font-semibold tracking-tight">
            오늘 할 일 <span className="text-sm font-normal text-muted">{summary.today.length}개</span>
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
            <p className="text-sm text-muted">오늘로 정한 할 일이 없습니다.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {summary.today.map((task) => (
                <TaskItem key={task.id} task={task} objectives={week.objectives} today={today} />
              ))}
            </ul>
          )}

          {overdue.length > 0 && (
            <section aria-labelledby="overdue-heading" className="mt-2 flex flex-col gap-2">
              <h3 id="overdue-heading" className="text-sm font-semibold text-danger">
                마감이 지난 할 일 {overdue.length}개
              </h3>
              <ul className="flex flex-col gap-2">
                {overdue.map((task) => (
                  <TaskItem key={task.id} task={task} objectives={week.objectives} today={today} />
                ))}
              </ul>
            </section>
          )}

          {summary.unscheduledOpen.length > 0 && (
            <details className="mt-2">
              <summary className="cursor-pointer text-sm font-semibold text-muted hover:text-ink">
                요일을 정하지 않은 할 일 {summary.unscheduledOpen.length}개
              </summary>
              <ul className="mt-2 flex flex-col gap-2">
                {summary.unscheduledOpen.map((task) => (
                  <TaskItem key={task.id} task={task} objectives={week.objectives} today={today} />
                ))}
              </ul>
            </details>
          )}
        </section>

        <section aria-labelledby="objectives-heading" className="flex flex-col gap-3">
          <h2 id="objectives-heading" className="text-[22px] leading-7 font-semibold tracking-tight">
            이번 주 목표 <span className="text-sm font-normal text-muted">{week.objectives.length}개</span>
          </h2>
          {week.objectives.length === 0 ? (
            <p className="text-sm text-muted">
              아직 이번 주 목표가 없습니다.{" "}
              <Link href={`/week/${weekStart}`} className="font-semibold underline underline-offset-4 hover:text-muted">
                주간 계획에서 세우기
              </Link>
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {week.objectives.map((objective) => (
                <li key={objective.id} className={`${cardClass} flex flex-col gap-2`}>
                  <div>
                    <p className="font-medium break-words">{objective.title}</p>
                    <p className="mt-0.5 text-xs text-muted break-words">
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
              <p className="mt-1 line-clamp-4 whitespace-pre-wrap break-words text-sm text-muted">
                {week.memo}
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
