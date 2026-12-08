import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

/**
 * 로그인 세션. 쿠키에는 무작위 토큰을, DB에는 그 토큰의 SHA-256 해시만 저장한다.
 * 로그아웃하면 문서를 지우고, 만료된 문서는 TTL 인덱스로 MongoDB가 지운다.
 */
const sessionSchema = new Schema(
  {
    tokenHash: { type: String, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);

sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export type SessionDoc = InferSchemaType<typeof sessionSchema>;

export const Session: Model<SessionDoc> =
  (models.Session as Model<SessionDoc>) || model<SessionDoc>("Session", sessionSchema);
