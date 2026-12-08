import { describe, expect, it } from "vitest";
import {
  formatWeekRange,
  getWeekDays,
  getWeekStart,
  isValidWeekStart,
  parseWeekStart,
  shiftWeek,
  toDayIndex,
} from "./week";

describe("getWeekStart", () => {
  it("평일은 그 주 월요일을 돌려준다", () => {
    expect(getWeekStart(new Date(2026, 11, 10))).toBe("2026-12-07"); // 수요일
  });

  it("월요일은 자기 자신을 돌려준다", () => {
    expect(getWeekStart(new Date(2026, 11, 7))).toBe("2026-12-07");
  });

  it("일요일은 앞쪽 월요일에 속한다", () => {
    expect(getWeekStart(new Date(2026, 11, 13))).toBe("2026-12-07");
  });

  it("연도 경계를 넘는 주를 처리한다", () => {
    expect(getWeekStart(new Date(2027, 0, 1))).toBe("2026-12-28"); // 금요일
  });
});

describe("parseWeekStart / isValidWeekStart", () => {
  it("형식이 틀리거나 없는 날짜는 null", () => {
    expect(parseWeekStart("2026-13-01")).toBeNull();
    expect(parseWeekStart("2026-2-1")).toBeNull();
    expect(parseWeekStart("abc")).toBeNull();
  });

  it("월요일만 유효한 주 시작일이다", () => {
    expect(isValidWeekStart("2026-12-07")).toBe(true);
    expect(isValidWeekStart("2026-12-08")).toBe(false);
  });
});

describe("shiftWeek", () => {
  it("이전·다음 주로 이동한다", () => {
    expect(shiftWeek("2026-12-28", 1)).toBe("2027-01-04");
    expect(shiftWeek("2027-01-04", -1)).toBe("2026-12-28");
  });
});

describe("getWeekDays / toDayIndex", () => {
  it("월~일 7일을 돌려주고 요일 인덱스가 0~6이다", () => {
    const days = getWeekDays("2026-12-07");
    expect(days).toHaveLength(7);
    expect(days.map(toDayIndex)).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });
});

describe("formatWeekRange", () => {
  it("같은 해 안의 주", () => {
    expect(formatWeekRange("2026-12-07")).toBe("2026년 12월 7일 – 12월 13일");
  });

  it("연도가 바뀌는 주는 끝에도 연도를 붙인다", () => {
    expect(formatWeekRange("2026-12-28")).toBe("2026년 12월 28일 – 2027년 1월 3일");
  });
});