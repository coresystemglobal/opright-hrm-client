import { forwardedFor } from "./request-guard";
// Token/cookie helpers with no Next.js server APIs, so proxy.ts can use them too.

export const ACCESS_COOKIE = "hrms_at";
export const REFRESH_COOKIE = "hrms_rt";

const REFRESH_MAX_AGE = 60 * 60 * 24 * 30;

export const BACKEND_URL = (process.env.BACKEND_URL ?? "http://localhost:3001").replace(/\/$/, "");

/** Public URL of the API, used for browser redirects (OAuth). Defaults to BACKEND_URL. */
export const PUBLIC_API_URL = (process.env.PUBLIC_API_URL ?? BACKEND_URL).replace(/\/$/, "");

export type TokenPair = { accessToken: string; refreshToken: string; expiresIn?: number };

export function isTokenPair(value: unknown): value is TokenPair {
  const v = value as Partial<TokenPair> | null;
  return typeof v?.accessToken === "string" && typeof v?.refreshToken === "string";
}

/** Nest responses are either the tokens themselves or wrapped as `{ tokens }` / `{ data }`. */
export function extractTokens(body: unknown): TokenPair | null {
  const b = body as Record<string, unknown> | null;
  for (const candidate of [b, b?.tokens, b?.data]) if (isTokenPair(candidate)) return candidate;
  return null;
}

export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export function sessionCookies(tokens: TokenPair) {
  return [
    { name: ACCESS_COOKIE, value: tokens.accessToken, ...cookieOptions, maxAge: tokens.expiresIn ?? 900 },
    { name: REFRESH_COOKIE, value: tokens.refreshToken, ...cookieOptions, maxAge: REFRESH_MAX_AGE },
  ];
}

/** Calls the Nest API directly (server side only). */
export async function backendFetch(path: string, init: RequestInit & { token?: string } = {}) {
  const { token, headers, ...rest } = init;
  return fetch(`${BACKEND_URL}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(await forwardedFor()),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    cache: "no-store",
  });
}

/** Exchanges a refresh token for a new pair (null when it is invalid or the API is down). */
export async function exchangeRefreshToken(refreshToken: string): Promise<TokenPair | null> {
  try {
    const res = await backendFetch("/api/v1/auth/refresh", { method: "POST", body: JSON.stringify({ refreshToken }) });
    const tokens = extractTokens(await res.json().catch(() => null));
    return res.ok ? tokens : null;
  } catch {
    return null;
  }
}
