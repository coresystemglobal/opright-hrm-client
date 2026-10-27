import "server-only";
import { cookies } from "next/headers";
import { ACCESS_COOKIE, REFRESH_COOKIE, exchangeRefreshToken, sessionCookies, type TokenPair } from "./tokens";

export * from "./tokens";

export async function setSession(tokens: TokenPair) {
  const jar = await cookies();
  for (const c of sessionCookies(tokens)) jar.set(c);
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete(ACCESS_COOKIE);
  jar.delete(REFRESH_COOKIE);
}

/** Refreshes the session cookies in a Route Handler; returns the new access token or null. */
export async function refreshSession(): Promise<string | null> {
  const jar = await cookies();
  const refreshToken = jar.get(REFRESH_COOKIE)?.value;
  if (!refreshToken) return null;
  const tokens = await exchangeRefreshToken(refreshToken);
  if (!tokens) return null;
  await setSession(tokens);
  return tokens.accessToken;
}

export function errorMessage(body: unknown): string | undefined {
  const m = (body as { message?: unknown } | null)?.message;
  if (Array.isArray(m)) return m.join(" ");
  return typeof m === "string" ? m : undefined;
}
