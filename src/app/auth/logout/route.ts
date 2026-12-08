import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, deleteSession, sessionCookieOptions } from "@/lib/auth/session";

/**
 * 로그아웃: DB의 세션 문서를 지우고 브라우저의 세션 쿠키도 지운다.
 * 상태를 바꾸는 요청이라 POST만 받는다. (SameSite=Lax 쿠키라 다른 사이트의 POST에는 쿠키가 실리지 않는다)
 */
export async function POST(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (token) {
    try {
      await deleteSession(token);
    } catch (error) {
      // DB 삭제에 실패해도 쿠키는 지운다. 남은 세션 문서는 만료 시각에 TTL 인덱스로 지워진다.
      console.error("deleteSession failed", error);
    }
  }

  const response = NextResponse.redirect(new URL("/login", request.url), 303);
  response.cookies.set(SESSION_COOKIE, "", sessionCookieOptions(0));
  return response;
}
