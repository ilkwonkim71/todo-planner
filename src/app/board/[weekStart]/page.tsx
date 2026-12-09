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
    <Suspense fallback={<p className="text-sm text-muted">보드를 불러오는 중…</p>}>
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
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-muted">{weekRelativeLabel(weekStart, thisWeek)} · 칸반</p>
            <h1 className="text-[26px] leading-8 font-bold tracking-tight">{formatWeekRange(weekStart)}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href={`/week/${weekStart}`} className="text-sm font-semibold underline underline-offset-4 hover:text-muted">
              주간 계획에서 편집
            </Link>
            <WeekNav basePath="/board" weekStart={weekStart} thisWeek={thisWeek} />
          </div>
        </div>
        <ProgressBar label="주간 진행률" progress={countProgress(tasks)} />
      </header>

      <div className="rounded-2xl border border-line-soft bg-surface p-4 shadow-search">
        <TaskForm action={createTask.bind(null, weekStart)} objectives={week.objectives} submitLabel="추가" />
      </div>

      <KanbanBoard tasks={tasks} today={format(now, "yyyy-MM-dd")} />
      <p className="text-xs text-muted">
        카드를 끌어서 상태를 바꾸거나 순서를 정합니다. 키보드: 카드에서 스페이스바 → 화살표 → 스페이스바.
      </p>
    </div>
  );
}
