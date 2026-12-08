import { z } from "zod";
import { TASK_PRIORITIES, TASK_STATUSES } from "@/lib/task-constants";
import { parseWeekStart } from "@/lib/week";
import { objectIdSchema } from "./goal";

const optionalObjectId = z
  .string()
  .transform((v) => (v === "" ? null : v))
  .pipe(objectIdSchema.nullable());

export const taskInputSchema = z.object({
  title: z
    .string("할 일을 입력해 주세요.")
    .trim()
    .min(1, "할 일을 입력해 주세요.")
    .max(300, "할 일은 300자 이하로 입력해 주세요."),
  weeklyObjectiveId: optionalObjectId,
  // "" = 요일 미지정, "0"~"6" = 월~일
  dayOfWeek: z
    .string()
    .transform((v) => (v === "" ? null : Number(v)))
    .pipe(z.number().int().min(0).max(6, "요일을 다시 선택해 주세요.").nullable()),
  // "" = 우선순위 없음
  priority: z
    .string()
    .transform((v) => (v === "" ? null : v))
    .pipe(z.enum(TASK_PRIORITIES, "우선순위를 다시 선택해 주세요.").nullable()),
  // "" = 마감일 없음, 그 외 yyyy-MM-dd (실제 있는 날짜)
  dueDate: z
    .string()
    .transform((v) => (v === "" ? null : v))
    .pipe(
      z
        .string()
        .refine((v) => parseWeekStart(v) !== null, "마감일을 다시 선택해 주세요.")
        .nullable(),
    ),
});

export type TaskInput = z.infer<typeof taskInputSchema>;

export function taskInputFromFormData(formData: FormData) {
  return {
    title: formData.get("title"),
    weeklyObjectiveId: formData.get("weeklyObjectiveId") ?? "",
    dayOfWeek: formData.get("dayOfWeek") ?? "",
    priority: formData.get("priority") ?? "",
    dueDate: formData.get("dueDate") ?? "",
  };
}

/** 칸반에서 카드를 옮긴 결과. orderedIds는 옮긴 뒤 대상 열의 전체 순서. */
export const moveTaskSchema = z
  .object({
    taskId: objectIdSchema,
    status: z.enum(TASK_STATUSES),
    orderedIds: z.array(objectIdSchema).max(500),
  })
  .refine((v) => v.orderedIds.includes(v.taskId), "옮긴 할 일이 대상 열 순서에 없습니다.")
  .refine((v) => new Set(v.orderedIds).size === v.orderedIds.length, "순서에 중복이 있습니다.");

export type MoveTaskInput = z.infer<typeof moveTaskSchema>;
