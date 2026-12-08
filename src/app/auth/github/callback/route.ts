import { NextResponse, type NextRequest } from "next/server";
import { connectDB } from "@/lib/db";
import {
  GITHUB_TOKEN_URL,
  GITHUB_USER_URL,
  STATE_COOKIE,
  STATE_COOKIE_PATH,
  callbackUrl,
  parseGitHubUser,
  parseTokenResponse,
  readGitHubConfig,
  safeEqual,
} from "@/lib/auth/oauth";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE_SECONDS,
  createSession,
  deleteSession,
  sessionCookieOptions,
} from "@/lib/auth/session";
import { User } from "@/models/User";

function clearStateCookie(response: NextResponse) {
  response.cookies.set(STATE_COOKIE, "", { path: STATE_COOKIE_PATH, maxAge: 0 });
  return response;
}

/**
 * GitHub 콜백: state를 확인하고, code를 access token으로 바꿔 사용자 정보를 받은 뒤
 * 사용자(username, avatar_url)를 저장하고 새 세션을 만든다. access token은 저장하지 않는다.
 */
export async function GET(request: NextRequest) {
  const fail = (code: string) =>
    clearStateCookie(NextResponse.redirect(new URL(`/login?error=${code}`, request.url)));

  const params = request.nextUrl.searchParams;
  if (params.get("error")) return fail("denied");

  const config = readGitHubConfig(process.env);
  if (!config) return fail("config");

  const code = params.get("code");
  if (!code || !safeEqual(params.get("state"), request.cookies.get(STATE_COOKIE)?.value)) {
    return fail("state");
  }

  let sessionToken: string;
  try {
    const tokenResponse = await fetch(GITHUB_TOKEN_URL, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: config.clientId,
        client_secret: config.clientSecret,
        code,
        redirect_uri: callbackUrl(process.env.APP_URL, request.nextUrl.origin),
      }),
      cache: "no-store",
    });
    const accessToken = tokenResponse.ok ? parseTokenResponse(await tokenResponse.json()) : null;
    if (!accessToken) return fail("github");

    const userResponse = await fetch(GITHUB_USER_URL, {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${accessToken}`,
        "User-Agent": "todo-planner",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      cache: "no-store",
    });
    const profile = userResponse.ok ? parseGitHubUser(await userResponse.json()) : null;
    if (!profile) return fail("github");

    await connectDB();
    const user = await User.findOneAndUpdate(
      { githubId: profile.githubId },
      { $set: { username: profile.username, avatarUrl: profile.avatarUrl } },
      { upsert: true, new: true },
    );

    // 이전 세션 쿠키가 남아 있으면 그 세션은 지우고 새로 발급한다.
    const previous = request.cookies.get(SESSION_COOKIE)?.value;
    if (previous) await deleteSession(previous);
    sessionToken = await createSession(user._id);
  } catch (error) {
    console.error("GitHub OAuth callback failed", error);
    return fail("github");
  }

  const response = NextResponse.redirect(new URL("/", request.url));
  response.cookies.set(SESSION_COOKIE, sessionToken, sessionCookieOptions(SESSION_MAX_AGE_SECONDS));
  return clearStateCookie(response);
}
