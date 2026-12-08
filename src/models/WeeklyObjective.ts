import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

/** 한 주에 만들 수 있는 주간 목표의 최대 개수. 생성 시 서버 액션에서 검증한다. */
export const MAX_OBJECTIVES_PER_WEEK = 5;

const weeklyObjectiveSchema = new Schema(
  {
    // 소유자. 로그인한 사용자 본인의 데이터만 조회·수정한다.
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },    weeklyPlanId: { type: Schema.Types.ObjectId, ref: "WeeklyPlan", required: true },
    // 연결된 1년 목표. 목표가 삭제되면 null로 풀린다.
    goalId: { type: Schema.Types.ObjectId, ref: "Goal", default: null },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

weeklyObjectiveSchema.index({ weeklyPlanId: 1, order: 1 });
weeklyObjectiveSchema.index({ userId: 1, goalId: 1 });

export type WeeklyObjectiveDoc = InferSchemaType<typeof weeklyObjectiveSchema>;

export const WeeklyObjective: Model<WeeklyObjectiveDoc> =
  (models.WeeklyObjective as Model<WeeklyObjectiveDoc>) ||
  model<WeeklyObjectiveDoc>("WeeklyObjective", weeklyObjectiveSchema);
