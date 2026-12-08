import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

/** GitHub로 로그인한 사용자. GitHub 숫자 id로 식별한다. (username은 바뀔 수 있다) */
const userSchema = new Schema(
  {
    githubId: { type: Number, required: true, unique: true },
    username: { type: String, required: true },
    avatarUrl: { type: String, default: "" },
  },
  { timestamps: true },
);

export type UserDoc = InferSchemaType<typeof userSchema>;

export const User: Model<UserDoc> =
  (models.User as Model<UserDoc>) || model<UserDoc>("User", userSchema);
