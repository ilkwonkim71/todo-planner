import { describe, expect, it } from "vitest";
import { z } from "zod";
import {
  memoSchema,
  objectiveInputFromFormData,
  objectiveInputSchema,
  weekStartSchema,
} from "./weeklyPlan";

function form(fields: Record<string, string>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  return objectiveInputFromFormData(fd);
}

const GOAL_ID = "65f1c2a9e4b0a1b2c3d4e5f6";

describe("weekStartSchema", () => {
  it("월요일 날짜만 받는다", () => {
    expect(weekStartSchema.safeParse("2026-12-07").success).toBe(true);
    expect(weekStartSchema.safeParse("2026-12-08").success).toBe(false);
    expect(weekStartSchema.safeParse("2026-12-7").success).toBe(false);
    expect(weekStartSchema.safeParse("../etc").success).toBe(false);
  });
});

describe("objectiveInputSchema", () => {
  it("1년 목표와 연결된 주간 목표를 받는다", () => {
    const result = objectiveInputSchema.safeParse(form({ title: " 스피킹 5회 ", goalId: GOAL_ID }));
    expect(result.success).toBe(true);
    expect(result.data).toEqual({ title: "스피킹 5회", goalId: GOAL_ID });
  });

  it("goalId가 비었거나 없으면 연결 없음(null)으로 본다", () => {
    expect(objectiveInputSchema.safeParse(form({ title: "독서", goalId: "" })).data?.goalId).toBeNull();
    expect(objectiveInputSchema.safeParse(form({ title: "독서" })).data?.goalId).toBeNull();
  });

  it("잘못된 goalId는 거부한다", () => {
    const result = objectiveInputSchema.safeParse(form({ title: "독서", goalId: "nope" }));
    expect(result.success).toBe(false);
    expect(z.flattenError(result.error!).fieldErrors.goalId).toBeDefined();
  });

  it("빈 제목은 거부한다", () => {
    const result = objectiveInputSchema.safeParse(form({ title: "  " }));
    expect(z.flattenError(result.error!).fieldErrors.title).toEqual(["주간 목표를 입력해 주세요."]);
  });
});

describe("memoSchema", () => {
  it("10000자까지 받는다", () => {
    expect(memoSchema.safeParse("가".repeat(10000)).success).toBe(true);
    expect(memoSchema.safeParse("가".repeat(10001)).success).toBe(false);
  });
});
