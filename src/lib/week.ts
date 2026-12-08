import { addDays, addWeeks, format, isValid, parse, startOfWeek } from "date-fns";

/** 주 시작 요일: 월요일 */
const WEEK_OPTIONS = { weekStartsOn: 1 } as const;
const WEEK_START_FORMAT = "yyyy-MM-dd";

export const DAY_LABELS = ["월", "화", "수", "목", "금", "토", "일"] as const;

/** 주어진 날짜가 속한 주의 월요일을 yyyy-MM-dd 문자열로 돌려준다. */
export function getWeekStart(date: Date = new Date()): string {
  return format(startOfWeek(date, WEEK_OPTIONS), WEEK_START_FORMAT);
}

/** yyyy-MM-dd 문자열을 로컬 시간 자정의 Date로 바꾼다. 형식이 틀리면 null. */
export function parseWeekStart(weekStart: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(weekStart)) return null;
  const date = parse(weekStart, WEEK_START_FORMAT, new Date());
  return isValid(date) ? date : null;
}

/** 월요일 날짜 문자열인지 확인한다. */
export function isValidWeekStart(weekStart: string): boolean {
  const date = parseWeekStart(weekStart);
  return date !== null && getWeekStart(date) === weekStart;
}

/** 이전·다음 주로 이동한 주 시작일. */
export function shiftWeek(weekStart: string, weeks: number): string {
  const date = parseWeekStart(weekStart);
  if (!date) throw new Error(`잘못된 주 시작일: ${weekStart}`);
  return getWeekStart(addWeeks(date, weeks));
}

/** 그 주의 월~일 날짜 7개. */
export function getWeekDays(weekStart: string): Date[] {
  const date = parseWeekStart(weekStart);
  if (!date) throw new Error(`잘못된 주 시작일: ${weekStart}`);
  return Array.from({ length: 7 }, (_, i) => addDays(date, i));
}

/** Date의 요일을 0(월)~6(일) 인덱스로 바꾼다. */
export function toDayIndex(date: Date): number {
  return (date.getDay() + 6) % 7;
}
