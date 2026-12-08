import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { TASK_PRIORITIES, TASK_STATUSES } from "@/lib/task-constants";

export { TASK_PRIORITIES, TASK_STATUSES, type TaskPriority, type TaskStatus } from "@/lib/task-constants";

const taskSchema = new Schema(
  {
    // 소유자. 로그인한 사용자 본인의 데이터만 조회·수정한다.
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },    title: { type: String, required: true, trim: true, maxlength: 300 },
    status: { type: String, enum: TASK_STATUSES, default: "todo", required: true },
    weeklyPlanId: { type: Schema.Types.ObjectId, ref: "WeeklyPlan", required: true },
    // 연결된 주간 목표. 주간 목표가 삭제되면 null로 풀린다.
    weeklyObjectiveId: { type: Schema.Types.ObjectId, ref: "WeeklyObjective", default: null },
    // 0 = 월요일 … 6 = 일요일, null = 요일 미지정
    dayOfWeek: { type: Number, min: 0, max: 6, default: null },
    // 칸반 열 안에서의 순서
    order: { type: Number, default: 0 },
    // P1
    priority: { type: String, enum: [...TASK_PRIORITIES, null], default: null },
    // 마감일 (yyyy-MM-dd). 시간대에 따라 날짜가 바뀌지 않도록 문자열로 저장한다.
    dueDate: { type: String, match: /^\d{4}-\d{2}-\d{2}$/, default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

taskSchema.index({ weeklyPlanId: 1, status: 1, order: 1 });
taskSchema.index({ weeklyObjectiveId: 1 });
taskSchema.index({ userId: 1 });

export type TaskDoc = InferSchemaType<typeof taskSchema>;

export const Task: Model<TaskDoc> =
  (models.Task as Model<TaskDoc>) || model<TaskDoc>("Task", taskSchema);
