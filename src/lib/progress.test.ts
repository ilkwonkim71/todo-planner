import { describe, expect, it } from "vitest";
import { countProgress, progressPercent, sumProgress } from "./progress";

describe("progressPercent", () => {
  it("할 일이 없으면 null", () => {
    expect(progressPercent({ total: 0, done: 0 })).toBeNull();
  });

  it("일부 완료, 전부 완료, 미완료", () => {
    expect(progressPercent({ total: 3, done: 1 })).toBe(33);
    expect(progressPercent({ total: 3, done: 2 })).toBe(67);
    expect(progressPercent({ total: 4, done: 4 })).toBe(100);
    expect(progressPercent({ total: 4, done: 0 })).toBe(0);
  });

  it("done이 total보다 커도 100을 넘지 않는다", () => {
    expect(progressPercent({ total: 2, done: 5 })).toBe(100);
  });
});

describe("sumProgress / countProgress", () => {
  it("집계를 더한다", () => {
    expect(sumProgress([{ total: 2, done: 1 }, { total: 3, done: 3 }])).toEqual({ total: 5, done: 4 });
    expect(sumProgress([])).toEqual({ total: 0, done: 0 });
  });

  it("할 일 목록에서 완료 수를 센다", () => {
    expect(countProgress([{ status: "done" }, { status: "todo" }, { status: "doing" }])).toEqual({ total: 3, done: 1 });
  });
});
