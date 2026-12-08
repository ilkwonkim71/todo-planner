import { describe, expect, it } from "vitest";
import {
  buildAuthorizeUrl,
  callbackUrl,
  hashToken,
  loginErrorMessage,
  parseGitHubUser,
  parseTokenResponse,
  randomToken,
  readGitHubConfig,
  safeEqual,
} from "./oauth";

describe("readGitHubConfig", () => {
  it("returns both values when set", () => {
    expect(readGitHubConfig({ GITHUB_CLIENT_ID: "id", GITHUB_CLIENT_SECRET: "secret" })).toEqual({
      clientId: "id",
      clientSecret: "secret",
    });
  });

  it("returns null when either is missing or blank", () => {
    expect(readGitHubConfig({ GITHUB_CLIENT_ID: "id" })).toBeNull();
    expect(readGitHubConfig({ GITHUB_CLIENT_ID: " ", GITHUB_CLIENT_SECRET: "secret" })).toBeNull();
    expect(readGitHubConfig({})).toBeNull();
  });
});

describe("tokens", () => {
  it("randomToken is url-safe and unique", () => {
    const a = randomToken();
    expect(a).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(randomToken()).not.toBe(a);
  });

  it("hashToken is a stable sha256 hex that differs from the token", () => {
    expect(hashToken("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    expect(hashToken("abc")).not.toBe("abc");
  });

  it("safeEqual compares only equal non-empty strings as true", () => {
    expect(safeEqual("state1", "state1")).toBe(true);
    expect(safeEqual("state1", "state2")).toBe(false);
    expect(safeEqual("short", "longer-value")).toBe(false);
    expect(safeEqual("", "")).toBe(false);
    expect(safeEqual(null, "x")).toBe(false);
    expect(safeEqual("x", undefined)).toBe(false);
  });
});

describe("urls", () => {
  it("builds the GitHub authorize url with client id, redirect and state", () => {
    const url = new URL(buildAuthorizeUrl("cid", "http://localhost:3000/auth/github/callback", "st"));
    expect(url.origin + url.pathname).toBe("https://github.com/login/oauth/authorize");
    expect(url.searchParams.get("client_id")).toBe("cid");
    expect(url.searchParams.get("redirect_uri")).toBe("http://localhost:3000/auth/github/callback");
    expect(url.searchParams.get("state")).toBe("st");
    expect(url.searchParams.has("client_secret")).toBe(false);
  });

  it("callbackUrl prefers APP_URL and trims trailing slashes", () => {
    expect(callbackUrl(undefined, "http://localhost:3000")).toBe("http://localhost:3000/auth/github/callback");
    expect(callbackUrl("", "http://localhost:3000")).toBe("http://localhost:3000/auth/github/callback");
    expect(callbackUrl("https://todo.example.com/", "http://internal:3000")).toBe(
      "https://todo.example.com/auth/github/callback",
    );
  });
});

describe("parseTokenResponse", () => {
  it("returns the access token", () => {
    expect(parseTokenResponse({ access_token: "gho_x", token_type: "bearer", scope: "" })).toBe("gho_x");
  });

  it("returns null for errors and unexpected shapes", () => {
    expect(parseTokenResponse({ error: "bad_verification_code", error_description: "expired" })).toBeNull();
    expect(parseTokenResponse({ access_token: "" })).toBeNull();
    expect(parseTokenResponse(null)).toBeNull();
  });
});

describe("parseGitHubUser", () => {
  it("keeps id, username and avatar url", () => {
    expect(
      parseGitHubUser({ id: 42, login: "octocat", avatar_url: "https://avatars.githubusercontent.com/u/42?v=4", email: null }),
    ).toEqual({ githubId: 42, username: "octocat", avatarUrl: "https://avatars.githubusercontent.com/u/42?v=4" });
  });

  it("allows a missing avatar", () => {
    expect(parseGitHubUser({ id: 1, login: "a", avatar_url: null })).toEqual({ githubId: 1, username: "a", avatarUrl: "" });
  });

  it("rejects responses without id or login", () => {
    expect(parseGitHubUser({ login: "a" })).toBeNull();
    expect(parseGitHubUser({ id: 1, login: "" })).toBeNull();
    expect(parseGitHubUser({ message: "Bad credentials" })).toBeNull();
  });
});

describe("loginErrorMessage", () => {
  it("maps known codes, falls back for unknown, and is null without a code", () => {
    expect(loginErrorMessage("state")).toContain("만료");
    expect(loginErrorMessage("<script>")).toBe("로그인하지 못했습니다. 다시 시도해 주세요.");
    expect(loginErrorMessage(undefined)).toBeNull();
  });
});
