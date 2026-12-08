/** 진행률 계산. 할 일 개수 기준 (완료 수 / 전체 수). */

export type ProgressCount = { total: number; done: number };

/** 0~100 정수 퍼센트. 할 일이 없으면 null (0%와 구분하기 위해). */
export function progressPercent({ total, done }: ProgressCount): number | null {
  if (total <= 0) return null;
  return Math.round((Math.min(done, total) / total) * 100);
}

/** 여러 집계를 더한다. (예: 3년 목표 = 하위 1년 목표들의 합) */
export function sumProgress(counts: ProgressCount[]): ProgressCount {
  return counts.reduce((acc, c) => ({ total: acc.total + c.total, done: acc.done + c.done }), {
    total: 0,
    done: 0,
  });
}

/** 할 일 목록의 진행 집계. */
export function countProgress(tasks: { status: string }[]): ProgressCount {
  return { total: tasks.length, done: tasks.filter((t) => t.status === "done").length };
}
