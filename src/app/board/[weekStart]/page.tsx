import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { format } from "date-fns";
import { createTask } from "@/actions/tasks";
import { KanbanBoard } from "@/components/board/KanbanBoard";
import { ProgressBar } from "@/components/ProgressBar";
import { TaskForm } from "@/components/tasks/TaskForm";
import { WeekNav, weekRelativeLabel } from "@/components/week/WeekNav";
import { countProgress } from "@/lib/progress";
import { listWeekTasks } from "@/lib/queries/tasks";
import { getWeekView } from "@/lib/queries/weeklyPlans";
import { formatWeekRange, getWeekStart, isValidWeekStart } from "@/lib/week";

export default function BoardPage({ params }: PageProps<"/board/[weekStart]">) {
  return (
    <Suspense fallback={<p className="text-sm text-zinc-500">보드를 불러오는 중…</p>}>
      <BoardContent params={params} />
    </Suspense>
  );
}

async function BoardContent({ params }: { params: PageProps<"/board/[weekStart]">["params"] }) {
  const { weekStart } = await params;
  if (!isValidWeekStart(weekStart)) notFound();

  await connection();
  const now = new Date();
  const thisWeek = getWeekStart(now);
  const [week, tasks] = await Promise.all([getWeekView(weekStart), listWeekTasks(weekStart)]);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-zinc-500">{weekRelativeLabel(weekStart, thisWeek)} · 칸반</p>
            <h1 className="text-2xl font-bold">{formatWeekRange(weekStart)}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href={`/week/${weekStart}`} className="text-sm underline">
              주간 계획에서 편집
            </Link>
            <WeekNav basePath="/board" weekStart={weekStart} thisWeek={thisWeek} />
          </div>
        </div>
        <ProgressBar label="주간 진행률" progress={countProgress(tasks)} />
      </header>

      <div className="rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900">
        <TaskForm action={createTask.bind(null, weekStart)} objectives={week.objectives} submitLabel="추가" />
      </div>

      <KanbanBoard tasks={tasks} today={format(now, "yyyy-MM-dd")} />
      <p className="text-xs text-zinc-500">
        카드를 끌어서 상태를 바꾸거나 순서를 정합니다. 키보드: 카드에서 스페이스바 → 화살표 → 스페이스바.
      </p>
    </div>
  );
}
