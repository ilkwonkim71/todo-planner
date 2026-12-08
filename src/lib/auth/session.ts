import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { cache } from "react";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { Session } from "@/models/Session";
import { User } from "@/models/User";
import { hashToken, randomToken } from "./oauth";

/**
 * 세션과 현재 사용자 (데이터 접근 계층).
 * 서버 컴포넌트, 서버 액션, 라우트 핸들러에서만 쓴다. 쿠키를 읽으므로 페이지에서는 <Suspense> 안에서 호출한다.
 */

export const SESSION_COOKIE = "todo_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30일

export type CurrentUser = { id: string; username: string; avatarUrl: string };

export function sessionCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

/** 새 세션을 만들고 쿠키에 넣을 토큰을 돌려준다. DB에는 해시만 남는다. */
export async function createSession(userId: Types.ObjectId): Promise<string> {
  await connectDB();
  const token = randomToken();
  await Session.create({
    tokenHash: hashToken(token),
    userId,
    expiresAt: new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000),
  });
  return token;
}

/** 세션 문서를 지운다. (로그아웃) */
export async function deleteSession(token: string): Promise<void> {
  await connectDB();
  await Session.deleteOne({ tokenHash: hashToken(token) });
}

/** 현재 로그인한 사용자. 없거나 세션이 만료됐으면 null. 한 요청 안에서는 한 번만 조회한다. */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  // 만료 확인에 현재 시각을 쓰므로 요청 시점에 실행되게 한다.
  await connection();
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  await connectDB();
  const session = await Session.findOne(
    { tokenHash: hashToken(token), expiresAt: { $gt: new Date() } },
    { userId: 1 },
  ).lean();
  if (!session) return null;

  const user = await User.findById(session.userId, { username: 1, avatarUrl: 1 }).lean();
  if (!user) return null;
  return { id: user._id.toString(), username: user.username, avatarUrl: user.avatarUrl ?? "" };
});

/**
 * 로그인한 사용자의 id. 로그인하지 않았으면 /login으로 보낸다.
 * redirect는 예외를 던지므로 서버 액션에서는 try/catch 밖에서 호출한다.
 */
export async function requireUserId(): Promise<Types.ObjectId> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return new Types.ObjectId(user.id);
}
