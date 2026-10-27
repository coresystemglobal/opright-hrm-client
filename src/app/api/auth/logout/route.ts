import { rejectCrossSite } from "@/lib/server/request-guard";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ACCESS_COOKIE, REFRESH_COOKIE, backendFetch, clearSession } from "@/lib/server/session";

export async function POST(request: Request) {
  const refused = rejectCrossSite(request);
  if (refused) return refused;
  const jar = await cookies();
  const token = jar.get(ACCESS_COOKIE)?.value;
  const refreshToken = jar.get(REFRESH_COOKIE)?.value;
  if (token) {
    // Best effort: the session is cleared locally even if the API call fails.
    await backendFetch("/api/v1/auth/logout", { method: "POST", token, body: JSON.stringify({ refreshToken }) }).catch(() => null);
  }
  await clearSession();
  return NextResponse.json({ ok: true });
}
