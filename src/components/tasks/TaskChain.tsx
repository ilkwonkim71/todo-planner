import type { TaskView } from "@/lib/queries/tasks";

/** 할 일 → 주간 목표 → 1년 목표 연결을 한 줄로 보여 준다. */
export function TaskChain({ task }: { task: Pick<TaskView, "objective" | "goal"> }) {
  if (!task.objective) {
    return <p className="text-xs text-zinc-400">주간 목표와 연결되지 않음</p>;
  }
  return (
    <p className="text-xs text-zinc-500 break-words">
      ↳ {task.objective.title}
      {task.goal ? (
        <>
          {" "}
          <span aria-hidden>›</span>
          <span className="sr-only">, 1년 목표:</span> {task.goal.title}
        </>
      ) : null}
    </p>
  );
}
