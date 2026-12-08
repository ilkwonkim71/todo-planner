import { z } from "zod";
import { isValidWeekStart } from "@/lib/week";
import { objectIdSchema } from "./goal";

export const weekStartSchema = z
  .string()
  .refine(isValidWeekStart, "잘못된 주입니다. 월요일 날짜(yyyy-MM-dd)여야 합니다.");

export const memoSchema = z.string().max(10000, "메모는 10000자 이하로 입력해 주세요.");

export const objectiveInputSchema = z.object({
  title: z
    .string("주간 목표를 입력해 주세요.")
    .trim()
    .min(1, "주간 목표를 입력해 주세요.")
    .max(200, "주간 목표는 200자 이하로 입력해 주세요."),
  // 빈 값이면 1년 목표와 연결하지 않는다.
  goalId: z
    .string()
    .transform((v) => (v === "" ? null : v))
    .pipe(objectIdSchema.nullable()),
});

export type ObjectiveInput = z.infer<typeof objectiveInputSchema>;

export function objectiveInputFromFormData(formData: FormData) {
  return {
    title: formData.get("title"),
    goalId: formData.get("goalId") ?? "",
  };
}
