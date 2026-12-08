import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { TASK_STATUSES } from "@/lib/task-constants";
export { TASK_STATUSES, type TaskStatus } from "@/lib/task-constants";


export const TASK_PRIORITIES = ["high", "medium", "low"] as const;
export type TaskPriority = (typeof TASK_PRIORITIES)[number];

const taskSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 300 },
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
    dueDate: { type: Date, default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

taskSchema.index({ weeklyPlanId: 1, status: 1, order: 1 });
taskSchema.index({ weeklyObjectiveId: 1 });

export type TaskDoc = InferSchemaType<typeof taskSchema>;

export const Task: Model<TaskDoc> =
  (models.Task as Model<TaskDoc>) || model<TaskDoc>("Task", taskSchema);
