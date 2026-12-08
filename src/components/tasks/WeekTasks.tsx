import { format } from "date-fns";
import { createTask } from "@/actions/tasks";
import type { TaskView } from "@/lib/queries/tasks";
import type { ObjectiveView } from "@/lib/queries/weeklyPlans";
import { TASK_STATUSES } from "@/lib/task-constants";
import { DAY_LABELS, getWeekDays } from "@/lib/week";
import { TaskForm } from "./TaskForm";
import { TaskItem } from "./TaskItem";

type Props = {
  weekStart: string;
  tasks: TaskView[];
  objectives: ObjectiveView[];
  /** 이번 주를 보고 있으면 오늘의 요일 인덱스 (강조 표시용). */
  todayIndex: number | null;
};

const statusRank = (t: TaskView) => TASK_STATUSES.indexOf(t.status);

/** 요일별 할 일 배치 (월~일, 요일 미정). */
export function WeekTasks({ weekStart, tasks, objectives, todayIndex }: Props) {
  const days = getWeekDays(weekStart);
  const rows: { key: string; label: string; sub?: string; day: number | null }[] = [
    ...DAY_LABELS.map((label, i) => ({ key: String(i), label, sub: format(days[i], "M/d"), day: i })),
    { key: "none", label: "미정", day: null },
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
        <TaskForm action={createTask.bind(null, weekStart)} objectives={objectives} submitLabel="추가" />
      </div>

      <div className="divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
        {rows.map((row) => {
          const dayTasks = tasks
            .filter((t) => t.dayOfWeek === row.day)
            .sort((a, b) => statusRank(a) - statusRank(b) || a.order - b.order);
          const isToday = row.day !== null && row.day === todayIndex;
          return (
            <section
              key={row.key}
              aria-label={row.day === null ? "요일 미정" : `${row.label}요일`}
              className={`grid grid-cols-[3.5rem_1fr] gap-3 px-3 py-2 ${isToday ? "bg-amber-50 dark:bg-amber-950/40" : ""}`}
            >
              <div className="pt-1 text-sm">
                <span className={`font-semibold ${isToday ? "text-amber-700 dark:text-amber-300" : ""}`}>{row.label}</span>
                {row.sub && <span className="ml-1 text-xs text-zinc-500">{row.sub}</span>}
                {isToday && <span className="block text-xs text-amber-700 dark:text-amber-300">오늘</span>}
              </div>
              {dayTasks.length === 0 ? (
                <p className="py-1 text-sm text-zinc-400">—</p>
              ) : (
                <ul className="flex flex-col gap-1.5">
                  {dayTasks.map((task) => (
                    <TaskItem key={task.id} task={task} objectives={objectives} />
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
