import { describe, expect, it } from "vitest";
import type { TaskPriority, TaskStatus } from "./task-constants";
import { compareTasks, isDueToday, isOverdue } from "./task-order";

function t(id: string, status: TaskStatus, priority: TaskPriority | null, order = 0) {
  return { id, status, priority, order };
}

describe("compareTasks", () => {
  it("상태 → 우선순위 → 순서로 정렬한다", () => {
    const list = [
      t("doneHigh", "done", "high"),
      t("todoLow", "todo", "low"),
      t("todoNone", "todo", null),
      t("todoHigh2", "todo", "high", 2),
      t("todoHigh1", "todo", "high", 1),
      t("doingNone", "doing", null),
      t("todoMedium", "todo", "medium"),
    ];
    expect(list.sort(compareTasks).map((x) => x.id)).toEqual([
      "doingNone",
      "todoHigh1",
      "todoHigh2",
      "todoMedium",
      "todoLow",
      "todoNone",
      "doneHigh",
    ]);
  });
});

describe("isOverdue / isDueToday", () => {
  const today = "2026-12-08";

  it("마감일이 지났고 끝나지 않은 할 일만 지남", () => {
    expect(isOverdue({ status: "todo", dueDate: "2026-12-07" }, today)).toBe(true);
    expect(isOverdue({ status: "doing", dueDate: "2025-12-31" }, today)).toBe(true);
    expect(isOverdue({ status: "done", dueDate: "2026-12-07" }, today)).toBe(false);
    expect(isOverdue({ status: "todo", dueDate: today }, today)).toBe(false);
    expect(isOverdue({ status: "todo", dueDate: null }, today)).toBe(false);
  });

  it("오늘 마감", () => {
    expect(isDueToday({ status: "todo", dueDate: today }, today)).toBe(true);
    expect(isDueToday({ status: "done", dueDate: today }, today)).toBe(false);
  });
});
