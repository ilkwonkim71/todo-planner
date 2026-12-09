"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { useRouter } from "next/navigation";
import { moveTask } from "@/actions/tasks";
import { findColumn, moveAcross, reorderWithin, sameColumns, type Columns } from "@/lib/board";
import type { TaskView } from "@/lib/queries/tasks";
import { TASK_STATUS_LABELS, TASK_STATUSES, type TaskStatus } from "@/lib/task-constants";
import { isOverdue } from "@/lib/task-order";
import { DAY_LABELS } from "@/lib/week";
import { TaskChain } from "../tasks/TaskChain";
import { DueLabel, PriorityBadge } from "../tasks/TaskMeta";
import { FormError } from "../ui";

function toColumns(tasks: TaskView[]): Columns {
  const byStatus = (status: TaskStatus) =>
    tasks
      .filter((t) => t.status === status)
      .sort((a, b) => a.order - b.order)
      .map((t) => t.id);
  return { todo: byStatus("todo"), doing: byStatus("doing"), done: byStatus("done") };
}

/** 열 제목 옆 점 색. */
const COLUMN_DOT: Record<TaskStatus, string> = {
  todo: "bg-line-strong",
  doing: "bg-brand",
  done: "bg-success",
};

type Props = {
  tasks: TaskView[];
  /** 오늘 날짜 yyyy-MM-dd (마감일 지남 표시용) */
  today: string;
};

export function KanbanBoard({ tasks, today }: Props) {
  // 서버 데이터가 바뀌면(저장 후 갱신) 화면 배치를 서버 기준으로 다시 맞춘다.
  const [serverTasks, setServerTasks] = useState(tasks);
  const [columns, setColumns] = useState(() => toColumns(tasks));
  if (tasks !== serverTasks) {
    setServerTasks(tasks);
    setColumns(toColumns(tasks));
  }

  const taskById = useMemo(() => new Map(tasks.map((t) => [t.id, t])), [tasks]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();
  const beforeDragRef = useRef<Columns | null>(null);
  const router = useRouter();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function titleOf(id: string | number) {
    return taskById.get(String(id))?.title ?? "할 일";
  }
  function columnLabelOf(id: string | number) {
    const column = findColumn(columns, String(id));
    return column ? TASK_STATUS_LABELS[column] : "";
  }

  const announcements: Announcements = {
    onDragStart: ({ active }) => `"${titleOf(active.id)}"을(를) 들었습니다.`,
    onDragOver: ({ active, over }) =>
      over ? `"${titleOf(active.id)}"이(가) ${columnLabelOf(over.id)} 열 위에 있습니다.` : undefined,
    onDragEnd: ({ active, over }) =>
      over ? `"${titleOf(active.id)}"을(를) ${columnLabelOf(over.id)} 열에 놓았습니다.` : "제자리에 놓았습니다.",
    onDragCancel: ({ active }) => `"${titleOf(active.id)}" 이동을 취소했습니다.`,
  };

  function handleDragStart({ active }: DragStartEvent) {
    beforeDragRef.current = columns;
    setActiveId(String(active.id));
    setError(null);
  }

  function handleDragOver({ active, over }: DragOverEvent) {
    if (!over) return;
    setColumns((current) => moveAcross(current, String(active.id), String(over.id)));
  }

  function handleDragCancel() {
    if (beforeDragRef.current) setColumns(beforeDragRef.current);
    beforeDragRef.current = null;
    setActiveId(null);
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    const before = beforeDragRef.current;
    beforeDragRef.current = null;
    setActiveId(null);
    if (!before) return;
    if (!over) {
      setColumns(before);
      return;
    }

    const id = String(active.id);
    const next = reorderWithin(columns, id, String(over.id));
    setColumns(next);
    if (sameColumns(before, next)) return;

    const status = findColumn(next, id);
    if (!status) return;
    startSaving(async () => {
      const res = await moveTask({ taskId: id, status, orderedIds: next[status] });
      if (!res.ok) {
        setColumns(before); // 저장에 실패하면 끌기 전으로 되돌린다
        setError(res.message);
        router.refresh(); // 다른 곳에서 바뀌었을 수 있으니 최신 상태를 다시 받는다
      }
    });
  }

  const activeTask = activeId ? taskById.get(activeId) : undefined;
  const activeColumn = activeId ? findColumn(columns, activeId) : null;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex h-5 items-center text-xs text-muted" aria-live="polite">
        {saving ? "저장 중…" : null}
      </div>
      <FormError message={error} />
      <DndContext
        id="kanban"
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
        accessibility={{
          announcements,
          screenReaderInstructions: {
            draggable:
              "스페이스바나 엔터로 할 일을 들고, 화살표 키로 옮긴 뒤 다시 스페이스바나 엔터로 놓습니다. Esc로 취소합니다.",
          },
        }}
      >
        <div className="grid gap-4 md:grid-cols-3">
          {TASK_STATUSES.map((status) => (
            <Column key={status} status={status} count={columns[status].length}>
              <SortableContext items={columns[status]} strategy={verticalListSortingStrategy}>
                {columns[status].map((id) => {
                  const task = taskById.get(id);
                  return task ? <SortableCard key={id} task={task} status={status} today={today} /> : null;
                })}
              </SortableContext>
            </Column>
          ))}
        </div>
        <DragOverlay>
          {activeTask && activeColumn ? (
            <CardBody task={activeTask} status={activeColumn} today={today} dragging />
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}

function Column({ status, count, children }: { status: TaskStatus; count: number; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <section
      aria-label={`${TASK_STATUS_LABELS[status]} 열`}
      className="flex flex-col gap-3 rounded-2xl bg-surface-muted p-4"
    >
      <h2 className="flex items-center justify-between text-base font-semibold">
        <span className="flex items-center gap-2">
          <span aria-hidden className={`size-2.5 rounded-full ${COLUMN_DOT[status]}`} />
          {TASK_STATUS_LABELS[status]}
        </span>
        <span className="rounded-full bg-surface px-2.5 py-0.5 text-xs font-semibold text-muted shadow-card tabular-nums">
          {count}
        </span>
      </h2>
      <div
        ref={setNodeRef}
        className={`flex min-h-24 flex-col gap-3 rounded-xl transition-colors duration-150 ${isOver ? "bg-line-soft outline-2 outline-dashed outline-line-strong" : ""}`}
      >
        {children}
        {count === 0 && <p className="py-6 text-center text-xs text-muted">여기로 끌어 놓으세요</p>}
      </div>
    </section>
  );
}

function SortableCard({ task, status, today }: { task: TaskView; status: TaskStatus; today: string }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });
  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`touch-none ${isDragging ? "opacity-40" : ""}`}
      {...attributes}
      {...listeners}
      aria-roledescription="옮길 수 있는 할 일"
    >
      <CardBody task={task} status={status} today={today} />
    </div>
  );
}

function CardBody({
  task,
  status,
  today,
  dragging,
}: {
  task: TaskView;
  status: TaskStatus;
  today: string;
  dragging?: boolean;
}) {
  // 칸반에서는 끌고 있는 동안의 열(status)이 실제 상태다.
  const shown = { ...task, status };
  const overdue = isOverdue(shown, today);
  return (
    <article
      className={`flex cursor-grab flex-col gap-1 rounded-xl border bg-surface p-4 transition-shadow duration-200 hover:shadow-card-hover ${overdue ? "border-danger/40" : "border-line-soft"} ${dragging ? "rotate-2 cursor-grabbing shadow-float" : "shadow-card"}`}
    >
      <p className={`font-medium break-words ${status === "done" ? "text-muted line-through" : "text-ink"}`}>
        {task.title}
      </p>
      <TaskChain task={task} />
      <div className="mt-1 flex flex-wrap items-center gap-2">
        <PriorityBadge priority={task.priority} />
        <DueLabel task={shown} today={today} />
        {task.dayOfWeek !== null && <span className="text-xs text-muted">{DAY_LABELS[task.dayOfWeek]}요일</span>}
      </div>
    </article>
  );
}
