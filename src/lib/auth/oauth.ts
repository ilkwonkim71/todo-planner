import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { z } from "zod";

/** GitHub OAuth 순수 로직. 네트워크 호출과 쿠키는 라우트 핸들러가 맡는다. */

export const GITHUB_AUTHORIZE_URL = "https://github.com/login/oauth/authorize";
export const GITHUB_TOKEN_URL = "https://github.com/login/oauth/access_token";
export const GITHUB_USER_URL = "https://api.github.com/user";

export const CALLBACK_PATH = "/auth/github/callback";

/** 로그인 요청과 콜백을 짝짓는 state 값을 담는 쿠키. /auth/github 아래에서만 보낸다. */
export const STATE_COOKIE = "github_oauth_state";
export const STATE_COOKIE_PATH = "/auth/github";
export const STATE_MAX_AGE_SECONDS = 600;

export type GitHubConfig = { clientId: string; clientSecret: string };

/** 환경 변수에서 OAuth 설정을 읽는다. 하나라도 없으면 null. (비밀값은 코드에 두지 않는다) */
export function readGitHubConfig(env: Record<string, string | undefined>): GitHubConfig | null {
  const clientId = env.GITHUB_CLIENT_ID?.trim();
  const clientSecret = env.GITHUB_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

/** 추측할 수 없는 무작위 문자열 (state, 세션 토큰용). */
export function randomToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

/** 세션 토큰은 DB에 해시로만 저장한다. DB가 유출돼도 쿠키를 만들 수 없게 하기 위해서다. */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** 길이가 다르거나 비어 있으면 false. 같은 길이면 상수 시간으로 비교한다. */
export function safeEqual(a: string | undefined | null, b: string | undefined | null): boolean {
  if (!a || !b) return false;
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function buildAuthorizeUrl(clientId: string, redirectUri: string, state: string): string {
  const url = new URL(GITHUB_AUTHORIZE_URL);
  url.searchParams.set("client_id", clientId);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("state", state);
  // 공개 프로필(username, avatar)만 쓰므로 추가 권한(scope)은 요청하지 않는다.
  url.searchParams.set("allow_signup", "true");
  return url.toString();
}

/** 콜백 주소. APP_URL이 있으면 그것을, 없으면 요청이 들어온 주소를 쓴다. */
export function callbackUrl(appUrl: string | undefined, requestOrigin: string): string {
  const base = appUrl?.trim() ? appUrl.trim().replace(/\/+$/, "") : requestOrigin;
  return base + CALLBACK_PATH;
}

const tokenResponseSchema = z.union([
  z.object({ access_token: z.string().min(1) }),
  z.object({ error: z.string(), error_description: z.string().optional() }),
]);

/** 토큰 교환 응답에서 access token을 꺼낸다. 실패면 null. */
export function parseTokenResponse(json: unknown): string | null {
  const parsed = tokenResponseSchema.safeParse(json);
  if (!parsed.success || !("access_token" in parsed.data)) return null;
  return parsed.data.access_token;
}

const gitHubUserSchema = z.object({
  id: z.number().int().positive(),
  login: z.string().min(1),
  avatar_url: z.url().nullish(),
});

export type GitHubProfile = { githubId: number; username: string; avatarUrl: string };

/** GitHub /user 응답에서 저장할 값만 꺼낸다. 형식이 다르면 null. */
export function parseGitHubUser(json: unknown): GitHubProfile | null {
  const parsed = gitHubUserSchema.safeParse(json);
  if (!parsed.success) return null;
  return {
    githubId: parsed.data.id,
    username: parsed.data.login,
    avatarUrl: parsed.data.avatar_url ?? "",
  };
}

/** 로그인 화면에 보여 줄 오류 문구. 알 수 없는 코드는 일반 문구로 바꾼다. */
export const LOGIN_ERROR_MESSAGES: Record<string, string> = {
  config: "GitHub 로그인이 설정되지 않았습니다. 관리자에게 GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET 설정을 요청하세요.",
  state: "로그인 요청이 만료됐거나 올바르지 않습니다. 다시 시도해 주세요.",
  denied: "GitHub 로그인이 취소됐습니다.",
  github: "GitHub에서 사용자 정보를 받지 못했습니다. 잠시 후 다시 시도해 주세요.",
};

export function loginErrorMessage(code: string | undefined): string | null {
  if (!code) return null;
  return LOGIN_ERROR_MESSAGES[code] ?? "로그인하지 못했습니다. 다시 시도해 주세요.";
}
