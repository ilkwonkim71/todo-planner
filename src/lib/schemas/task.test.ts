import { describe, expect, it } from "vitest";
import { moveTaskSchema, taskInputFromFormData, taskInputSchema } from "./task";

function form(fields: Record<string, string>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  return taskInputFromFormData(fd);
}

const ID_A = "65f1c2a9e4b0a1b2c3d4e5f6";
const ID_B = "65f1c2a9e4b0a1b2c3d4e5f7";

describe("taskInputSchema", () => {
  it("요일과 주간 목표를 받는다", () => {
    const result = taskInputSchema.safeParse(
      form({ title: " 단어 50개 ", weeklyObjectiveId: ID_A, dayOfWeek: "2" }),
    );
    expect(result.data).toEqual({ title: "단어 50개", weeklyObjectiveId: ID_A, dayOfWeek: 2, priority: null, dueDate: null });
  });

  it("빈 값은 미지정(null)으로 본다", () => {
    const result = taskInputSchema.safeParse(form({ title: "산책" }));
    expect(result.data).toEqual({ title: "산책", weeklyObjectiveId: null, dayOfWeek: null, priority: null, dueDate: null });
  });

  it.each(["7", "-1", "1.5", "월"])("잘못된 요일 %j는 거부한다", (dayOfWeek) => {
    expect(taskInputSchema.safeParse(form({ title: "x", dayOfWeek })).success).toBe(false);
  });

  it("빈 제목과 잘못된 주간 목표 id는 거부한다", () => {
    expect(taskInputSchema.safeParse(form({ title: " " })).success).toBe(false);
    expect(taskInputSchema.safeParse(form({ title: "x", weeklyObjectiveId: "bad" })).success).toBe(false);
  });
});

describe("moveTaskSchema", () => {
  it("대상 열 순서에 옮긴 할 일이 있어야 한다", () => {
    expect(moveTaskSchema.safeParse({ taskId: ID_A, status: "done", orderedIds: [ID_B, ID_A] }).success).toBe(true);
    expect(moveTaskSchema.safeParse({ taskId: ID_A, status: "done", orderedIds: [ID_B] }).success).toBe(false);
  });

  it("중복 id와 잘못된 상태는 거부한다", () => {
    expect(moveTaskSchema.safeParse({ taskId: ID_A, status: "done", orderedIds: [ID_A, ID_A] }).success).toBe(false);
    expect(moveTaskSchema.safeParse({ taskId: ID_A, status: "archived", orderedIds: [ID_A] }).success).toBe(false);
  });
});

describe("taskInputSchema 우선순위·마감일", () => {
  it("우선순위와 마감일을 받는다", () => {
    const result = taskInputSchema.safeParse(form({ title: "x", priority: "high", dueDate: "2026-12-10" }));
    expect(result.data?.priority).toBe("high");
    expect(result.data?.dueDate).toBe("2026-12-10");
  });

  it.each([
    ["priority", "urgent"],
    ["dueDate", "2026-02-30"],
    ["dueDate", "2026/12/10"],
  ])("잘못된 %s %j는 거부한다", (field, value) => {
    expect(taskInputSchema.safeParse(form({ title: "x", [field]: value })).success).toBe(false);
  });
});