import { TASK_STATUSES, type TaskStatus } from "@/lib/task-constants";

/** 칸반 열별 할 일 id 순서. */
export type Columns = Record<TaskStatus, string[]>;

export function isStatus(id: string): id is TaskStatus {
  return (TASK_STATUSES as readonly string[]).includes(id);
}

/** id가 속한 열. id가 열 자체(빈 열에 놓을 때)면 그 열을 돌려준다. */
export function findColumn(columns: Columns, id: string): TaskStatus | null {
  if (isStatus(id)) return id;
  return TASK_STATUSES.find((status) => columns[status].includes(id)) ?? null;
}

/**
 * 다른 열 위로 끌고 갔을 때 카드를 그 열로 옮긴다.
 * overId가 카드면 그 카드 자리에, 열이면 맨 끝에 넣는다. 같은 열이면 그대로 돌려준다.
 */
export function moveAcross(columns: Columns, activeId: string, overId: string): Columns {
  const from = findColumn(columns, activeId);
  const to = findColumn(columns, overId);
  if (!from || !to || from === to) return columns;

  const target = columns[to];
  const overIndex = target.indexOf(overId);
  const insertAt = overIndex === -1 ? target.length : overIndex;

  return {
    ...columns,
    [from]: columns[from].filter((id) => id !== activeId),
    [to]: [...target.slice(0, insertAt), activeId, ...target.slice(insertAt)],
  };
}

/** 같은 열 안에서 activeId를 overId 자리로 옮긴다. */
export function reorderWithin(columns: Columns, activeId: string, overId: string): Columns {
  const column = findColumn(columns, activeId);
  if (!column || findColumn(columns, overId) !== column) return columns;

  const list = columns[column];
  const from = list.indexOf(activeId);
  const to = isStatus(overId) ? list.length - 1 : list.indexOf(overId);
  if (from === -1 || to === -1 || from === to) return columns;

  const next = [...list];
  next.splice(from, 1);
  next.splice(to, 0, activeId);
  return { ...columns, [column]: next };
}

/** 두 배치가 같은지 (변경이 없으면 서버에 저장하지 않기 위해). */
export function sameColumns(a: Columns, b: Columns): boolean {
  return TASK_STATUSES.every(
    (s) => a[s].length === b[s].length && a[s].every((id, i) => id === b[s][i]),
  );
}
