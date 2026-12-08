import { addDays, addWeeks, format, startOfWeek } from "date-fns";

/** 주 시작 요일: 월요일 */
const WEEK_OPTIONS = { weekStartsOn: 1 } as const;
const WEEK_START_FORMAT = "yyyy-MM-dd"; // getWeekStart 출력 형식

export const DAY_LABELS = ["월", "화", "수", "목", "금", "토", "일"] as const;

/** 주어진 날짜가 속한 주의 월요일을 yyyy-MM-dd 문자열로 돌려준다. */
export function getWeekStart(date: Date = new Date()): string {
  return format(startOfWeek(date, WEEK_OPTIONS), WEEK_START_FORMAT);
}

/** yyyy-MM-dd 문자열을 로컬 시간 자정의 Date로 바꾼다. 형식이 틀리면 null. */
export function parseWeekStart(weekStart: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(weekStart);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  // 현재 시각에 의존하지 않도록 직접 만든다. (Next.js 프리렌더링에서 new Date() 금지)
  const date = new Date(year, month - 1, day);
  const roundTrips =
    date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return roundTrips ? date : null; // 2026-02-30 같은 날짜는 거부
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

/** "2026년 12월 7일 – 12월 13일" 형태의 주 범위 표시. 연도가 바뀌는 주는 끝에도 연도를 붙인다. */
export function formatWeekRange(weekStart: string): string {
  const days = getWeekDays(weekStart);
  const start = days[0];
  const end = days[6];
  const endFormat = start.getFullYear() === end.getFullYear() ? "M월 d일" : "yyyy년 M월 d일";
  return `${format(start, "yyyy년 M월 d일")} – ${format(end, endFormat)}`;
}