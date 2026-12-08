import { NextResponse, type NextRequest } from "next/server";
import {
  STATE_COOKIE,
  STATE_COOKIE_PATH,
  STATE_MAX_AGE_SECONDS,
  buildAuthorizeUrl,
  callbackUrl,
  randomToken,
  readGitHubConfig,
} from "@/lib/auth/oauth";

/** GitHub 로그인 시작: state를 쿠키에 두고 GitHub 승인 화면으로 보낸다. */
export async function GET(request: NextRequest) {
  const config = readGitHubConfig(process.env);
  if (!config) {
    console.error("GitHub OAuth is not configured: set GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET");
    return NextResponse.redirect(new URL("/login?error=config", request.url));
  }

  const state = randomToken(16);
  const redirectUri = callbackUrl(process.env.APP_URL, request.nextUrl.origin);
  const response = NextResponse.redirect(buildAuthorizeUrl(config.clientId, redirectUri, state));
  response.cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: STATE_COOKIE_PATH,
    maxAge: STATE_MAX_AGE_SECONDS,
  });
  return response;
}
