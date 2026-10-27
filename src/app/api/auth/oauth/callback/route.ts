import { NextResponse } from "next/server";
import { backendFetch, errorMessage, extractTokens, setSession } from "@/lib/server/session";

/** Finishes social sign-in: swaps the one-time code from the API redirect for a session cookie. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const fail = (message: string) => NextResponse.redirect(new URL(`/login?error=${encodeURIComponent(message)}`, request.url));
  if (!code) return fail("Sign-in was cancelled.");

  try {
    const res = await backendFetch("/api/v1/auth/oauth/exchange", { method: "POST", body: JSON.stringify({ code }) });
    const body = await res.json().catch(() => null);
    const tokens = extractTokens(body);
    if (!res.ok || !tokens) return fail(errorMessage(body) ?? "Sign-in failed. Try again.");
    await setSession(tokens);
  } catch {
    return fail("The HRMS API is unreachable. Try again shortly.");
  }
  return NextResponse.redirect(new URL("/dashboard", request.url));
}
