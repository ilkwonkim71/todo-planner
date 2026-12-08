import { NextResponse, type NextRequest } from "next/server";

// 세션 쿠키 이름 (src/lib/auth/session.ts의 SESSION_COOKIE와 같아야 한다).
// Proxy는 렌더 코드와 따로 실행되므로 DB를 쓰는 세션 모듈을 가져오지 않는다.
const SESSION_COOKIE = "todo_session";

const PUBLIC_PATHS = ["/login", "/auth/"];

/**
 * 1차 확인: 세션 쿠키가 없으면 페이지 요청을 /login으로 보낸다.
 * 쿠키가 유효한지는 데이터 접근 계층(getCurrentUser, requireUserId)이 매번 DB에서 확인한다.
 * 서버 액션(POST)은 리다이렉트하지 않고 액션 안의 확인에 맡긴다.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p))) return NextResponse.next();
  if (request.method !== "GET" && request.method !== "HEAD") return NextResponse.next();
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();

  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = {
  // 정적 파일과 이미지 최적화 경로는 제외한다.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|gif|svg|ico|webp)$).*)"],
};
