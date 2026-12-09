import { format } from "date-fns";
import { createTask } from "@/actions/tasks";
import type { TaskView } from "@/lib/queries/tasks";
import type { ObjectiveView } from "@/lib/queries/weeklyPlans";
import { compareTasks } from "@/lib/task-order";
import { DAY_LABELS, getWeekDays } from "@/lib/week";
import { TaskForm } from "./TaskForm";
import { TaskItem } from "./TaskItem";

type Props = {
  weekStart: string;
  tasks: TaskView[];
  objectives: ObjectiveView[];
  /** 이번 주를 보고 있으면 오늘의 요일 인덱스 (강조 표시용). */
  todayIndex: number | null;
  /** 오늘 날짜 yyyy-MM-dd */
  today: string;
};

/** 요일별 할 일 배치 (월~일, 요일 미정). 각 요일 안에서는 상태 → 우선순위 → 순서로 정렬. */
export function WeekTasks({ weekStart, tasks, objectives, todayIndex, today }: Props) {
  const days = getWeekDays(weekStart);
  const rows: { key: string; label: string; sub?: string; day: number | null }[] = [
    ...DAY_LABELS.map((label, i) => ({ key: String(i), label, sub: format(days[i], "M/d"), day: i })),
    { key: "none", label: "미정", day: null },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-2xl border border-line-soft bg-surface p-4 shadow-search">
        <TaskForm action={createTask.bind(null, weekStart)} objectives={objectives} submitLabel="추가" />
      </div>

      <div className="divide-y divide-line-soft overflow-hidden rounded-2xl border border-line-soft bg-surface shadow-card">
        {rows.map((row) => {
          const dayTasks = tasks.filter((t) => t.dayOfWeek === row.day).sort(compareTasks);
          const isToday = row.day !== null && row.day === todayIndex;
          return (
            <section
              key={row.key}
              aria-label={row.day === null ? "요일 미정" : `${row.label}요일`}
              className={`grid grid-cols-[4rem_1fr] gap-4 px-5 py-4 ${isToday ? "bg-brand-soft/60" : ""}`}
            >
              <div className="pt-1 text-sm">
                <span className="font-semibold">{row.label}</span>
                {row.sub && <span className="ml-1 text-xs text-muted">{row.sub}</span>}
                {isToday && (
                  <span className="mt-1 block w-fit rounded-full bg-brand-active px-2 py-0.5 text-xs font-semibold text-white">
                    오늘
                  </span>
                )}
              </div>
              {dayTasks.length === 0 ? (
                <p className="py-1 text-sm text-faint">—</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {dayTasks.map((task) => (
                    <TaskItem key={task.id} task={task} objectives={objectives} today={today} />
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
