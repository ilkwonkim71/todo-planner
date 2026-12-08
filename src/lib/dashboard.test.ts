import { describe, expect, it } from "vitest";
import { summarizeWeek } from "./dashboard";
import type { TaskStatus } from "./task-constants";

function task(id: string, status: TaskStatus, dayOfWeek: number | null, order = 0, objectiveId?: string) {
  return { id, status, dayOfWeek, order, priority: null, objective: objectiveId ? { id: objectiveId } : null };
}

const tasks = [
  task("a", "todo", 1, 1, "o1"),
  task("b", "done", 1, 0, "o1"),
  task("c", "doing", 1, 0),
  task("d", "todo", 1, 0, "o2"),
  task("e", "todo", null, 0, "o1"),
  task("f", "done", null, 0),
  task("g", "doing", 3, 0),
];

describe("summarizeWeek", () => {
  it("상태별 개수를 센다", () => {
    expect(summarizeWeek(tasks, 1).counts).toEqual({ todo: 3, doing: 2, done: 2, total: 7 });
  });

  it("오늘 할 일을 진행 중 → 할 일 → 완료, 그 안에서는 순서대로 정렬한다", () => {
    expect(summarizeWeek(tasks, 1).today.map((t) => t.id)).toEqual(["c", "d", "a", "b"]);
  });

  it("이번 주가 아니면(todayIndex=null) 오늘 할 일은 비어 있다", () => {
    expect(summarizeWeek(tasks, null).today).toEqual([]);
  });

  it("요일 미정 중 끝나지 않은 할 일만 모은다", () => {
    expect(summarizeWeek(tasks, 1).unscheduledOpen.map((t) => t.id)).toEqual(["e"]);
  });

  it("주간 목표별 할 일 수와 완료 수를 센다", () => {
    expect(summarizeWeek(tasks, 1).byObjective).toEqual({
      o1: { total: 3, done: 1 },
      o2: { total: 1, done: 0 },
    });
  });

  it("할 일이 없으면 모두 0이다", () => {
    const s = summarizeWeek([], 0);
    expect(s.counts).toEqual({ todo: 0, doing: 0, done: 0, total: 0 });
    expect(s.today).toEqual([]);
    expect(s.byObjective).toEqual({});
  });
});
