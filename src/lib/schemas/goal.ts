import { z } from "zod";

export const GOAL_YEAR_MIN = 2000;
export const GOAL_YEAR_MAX = 2100;

export const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "잘못된 ID입니다.");

export const goalInputSchema = z.object({
  title: z
    .string("제목을 입력해 주세요.")
    .trim()
    .min(1, "제목을 입력해 주세요.")
    .max(200, "제목은 200자 이하로 입력해 주세요."),
  description: z
    .string()
    .trim()
    .max(5000, "설명은 5000자 이하로 입력해 주세요."),
  year: z.coerce
    .number("연도를 입력해 주세요.")
    .int("연도는 정수로 입력해 주세요.")
    .min(GOAL_YEAR_MIN, `연도는 ${GOAL_YEAR_MIN} 이상이어야 합니다.`)
    .max(GOAL_YEAR_MAX, `연도는 ${GOAL_YEAR_MAX} 이하여야 합니다.`),
  // 1년 목표가 속한 3년 목표. 빈 값이면 연결 없음. (3년 목표에서는 무시)
  parentGoalId: z
    .string()
    .transform((v) => (v === "" ? null : v))
    .pipe(objectIdSchema.nullable()),
});

export type GoalInput = z.infer<typeof goalInputSchema>;

/** FormData에서 목표 입력값을 꺼낸다. 빠진 설명·상위 목표는 빈 문자열로 본다. */
export function goalInputFromFormData(formData: FormData) {
  return {
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    year: formData.get("year"),
    parentGoalId: formData.get("parentGoalId") ?? "",
  };
}
