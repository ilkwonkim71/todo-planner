import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const weeklyPlanSchema = new Schema(
  {
    // 그 주 월요일의 날짜 문자열 (yyyy-MM-dd). URL(/week/[weekStart])에도 그대로 쓴다.
    weekStart: {
      type: String,
      required: true,
      unique: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    memo: { type: String, default: "", maxlength: 10000 },
    // 주간 회고 (P1)
    retrospective: { type: String, default: "", maxlength: 10000 },
  },
  { timestamps: true },
);

export type WeeklyPlanDoc = InferSchemaType<typeof weeklyPlanSchema>;

export const WeeklyPlan: Model<WeeklyPlanDoc> =
  (models.WeeklyPlan as Model<WeeklyPlanDoc>) ||
  model<WeeklyPlanDoc>("WeeklyPlan", weeklyPlanSchema);
