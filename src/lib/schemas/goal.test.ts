import { describe, expect, it } from "vitest";
import { z } from "zod";
import { goalInputFromFormData, goalInputSchema, objectIdSchema } from "./goal";

function form(fields: Record<string, string>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  return goalInputFromFormData(fd);
}

describe("goalInputSchema", () => {
  it("정상 입력을 받아 앞뒤 공백을 자르고 연도를 숫자로 바꾼다", () => {
    const result = goalInputSchema.safeParse(
      form({ title: "  영어 회화  ", description: " 매일 30분 ", year: "2027" }),
    );
    expect(result.success).toBe(true);
    expect(result.data).toEqual({ title: "영어 회화", description: "매일 30분", year: 2027, parentGoalId: null });
  });

  it("설명이 없으면 빈 문자열로 처리한다", () => {
    const result = goalInputSchema.safeParse(form({ title: "운동", year: "2026" }));
    expect(result.success).toBe(true);
    expect(result.data?.description).toBe("");
  });

  it("공백뿐인 제목은 거부한다", () => {
    const result = goalInputSchema.safeParse(form({ title: "   ", year: "2026" }));
    expect(result.success).toBe(false);
    expect(z.flattenError(result.error!).fieldErrors.title).toEqual(["제목을 입력해 주세요."]);
  });

  it("제목이 아예 없으면 거부한다", () => {
    const result = goalInputSchema.safeParse(form({ year: "2026" }));
    expect(result.success).toBe(false);
    expect(z.flattenError(result.error!).fieldErrors.title).toBeDefined();
  });

  it("200자를 넘는 제목은 거부한다", () => {
    const result = goalInputSchema.safeParse(form({ title: "가".repeat(201), year: "2026" }));
    expect(result.success).toBe(false);
  });

  it.each(["", "abc", "2026.5", "1999", "2101"])("잘못된 연도 %j는 거부한다", (year) => {
    const result = goalInputSchema.safeParse(form({ title: "목표", year }));
    expect(result.success).toBe(false);
    expect(z.flattenError(result.error!).fieldErrors.year).toBeDefined();
  });
});

describe("objectIdSchema", () => {
  it("24자리 16진수만 받는다", () => {
    expect(objectIdSchema.safeParse("65f1c2a9e4b0a1b2c3d4e5f6").success).toBe(true);
    expect(objectIdSchema.safeParse("not-an-id").success).toBe(false);
    expect(objectIdSchema.safeParse("65f1c2a9e4b0a1b2c3d4e5f").success).toBe(false);
  });
});

describe("goalInputSchema parentGoalId", () => {
  it("3년 목표 id를 받고, 잘못된 id는 거부한다", () => {
    const ok = goalInputSchema.safeParse(form({ title: "목표", year: "2026", parentGoalId: "65f1c2a9e4b0a1b2c3d4e5f6" }));
    expect(ok.data?.parentGoalId).toBe("65f1c2a9e4b0a1b2c3d4e5f6");
    expect(goalInputSchema.safeParse(form({ title: "목표", year: "2026", parentGoalId: "x" })).success).toBe(false);
  });
});