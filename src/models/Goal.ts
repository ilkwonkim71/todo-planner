import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

export const GOAL_HORIZONS = ["1y", "3y"] as const;

const goalSchema = new Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: "", maxlength: 5000 },
    // P0에서는 '1y'만 사용한다. '3y'는 P1의 3년 목표용으로 미리 둔다.
    horizon: { type: String, enum: GOAL_HORIZONS, default: "1y", required: true },
    year: { type: Number, required: true },
    // 1년 목표 → 3년 목표 연결 (P1)
    parentGoalId: { type: Schema.Types.ObjectId, ref: "Goal", default: null },
  },
  { timestamps: true },
);

goalSchema.index({ horizon: 1, year: 1 });

export type GoalDoc = InferSchemaType<typeof goalSchema>;

export const Goal: Model<GoalDoc> =
  (models.Goal as Model<GoalDoc>) || model<GoalDoc>("Goal", goalSchema);
