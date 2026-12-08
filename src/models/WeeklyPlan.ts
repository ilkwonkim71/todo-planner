import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const weeklyPlanSchema = new Schema(
  {
    // 소유자. 로그인한 사용자 본인의 데이터만 조회·수정한다.
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },    // 그 주 월요일의 날짜 문자열 (yyyy-MM-dd). URL(/week/[weekStart])에도 그대로 쓴다.
    weekStart: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    memo: { type: String, default: "", maxlength: 10000 },
    // 주간 회고 (P1)
    retrospective: { type: String, default: "", maxlength: 10000 },
  },
  { timestamps: true },
);

// 주는 사용자마다 하나씩. (예전의 weekStart 단독 unique 인덱스는 마이그레이션 스크립트가 지운다)
weeklyPlanSchema.index({ userId: 1, weekStart: 1 }, { unique: true });

export type WeeklyPlanDoc = InferSchemaType<typeof weeklyPlanSchema>;

export const WeeklyPlan: Model<WeeklyPlanDoc> =
  (models.WeeklyPlan as Model<WeeklyPlanDoc>) ||
  model<WeeklyPlanDoc>("WeeklyPlan", weeklyPlanSchema);
