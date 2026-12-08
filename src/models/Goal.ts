import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { GOAL_HORIZONS } from "@/lib/task-constants";

export { GOAL_HORIZONS, type GoalHorizon } from "@/lib/task-constants";

const goalSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: "", maxlength: 5000 },
    // '1y' = 1년 목표, '3y' = 3년 목표
    horizon: { type: String, enum: GOAL_HORIZONS, default: "1y", required: true },
    // 1년 목표: 그 해. 3년 목표: 시작 연도 (year ~ year+2).
    year: { type: Number, required: true },
    // 1년 목표 → 3년 목표 연결
    parentGoalId: { type: Schema.Types.ObjectId, ref: "Goal", default: null },
  },
  { timestamps: true },
);

goalSchema.index({ horizon: 1, year: 1 });

export type GoalDoc = InferSchemaType<typeof goalSchema>;

export const Goal: Model<GoalDoc> =
  (models.Goal as Model<GoalDoc>) || model<GoalDoc>("Goal", goalSchema);
