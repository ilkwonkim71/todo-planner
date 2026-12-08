import { describe, expect, it } from "vitest";
import { findColumn, moveAcross, reorderWithin, sameColumns, type Columns } from "./board";

const base: Columns = { todo: ["a", "b", "c"], doing: ["d"], done: [] };

describe("findColumn", () => {
  it("카드가 속한 열과 열 id 자체를 찾는다", () => {
    expect(findColumn(base, "b")).toBe("todo");
    expect(findColumn(base, "d")).toBe("doing");
    expect(findColumn(base, "done")).toBe("done");
    expect(findColumn(base, "zzz")).toBeNull();
  });
});

describe("moveAcross", () => {
  it("다른 열의 카드 위로 옮기면 그 자리에 들어간다", () => {
    expect(moveAcross(base, "a", "d")).toEqual({ todo: ["b", "c"], doing: ["a", "d"], done: [] });
  });

  it("빈 열(열 id) 위로 옮기면 맨 끝에 들어간다", () => {
    expect(moveAcross(base, "c", "done")).toEqual({ todo: ["a", "b"], doing: ["d"], done: ["c"] });
  });

  it("같은 열이면 바꾸지 않는다", () => {
    expect(moveAcross(base, "a", "c")).toBe(base);
  });

  it("원본을 바꾸지 않는다", () => {
    moveAcross(base, "a", "done");
    expect(base.todo).toEqual(["a", "b", "c"]);
  });
});

describe("reorderWithin", () => {
  it("같은 열 안에서 아래로, 위로 옮긴다", () => {
    expect(reorderWithin(base, "a", "c").todo).toEqual(["b", "c", "a"]);
    expect(reorderWithin(base, "c", "a").todo).toEqual(["c", "a", "b"]);
  });

  it("열 id 위에 놓으면 맨 끝으로 간다", () => {
    expect(reorderWithin(base, "a", "todo").todo).toEqual(["b", "c", "a"]);
  });

  it("다른 열이거나 제자리면 바꾸지 않는다", () => {
    expect(reorderWithin(base, "a", "d")).toBe(base);
    expect(reorderWithin(base, "b", "b")).toBe(base);
  });
});

describe("sameColumns", () => {
  it("순서까지 같아야 같다", () => {
    expect(sameColumns(base, { todo: ["a", "b", "c"], doing: ["d"], done: [] })).toBe(true);
    expect(sameColumns(base, { todo: ["b", "a", "c"], doing: ["d"], done: [] })).toBe(false);
  });
});
