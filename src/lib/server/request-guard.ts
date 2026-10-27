import "server-only";
import { headers } from "next/headers";
import { NextResponse } from "next/server";

/**
 * The browser's IP, as the platform in front of Next reported it. Forwarded to
 * the API so its per-IP limits (login, refresh) apply per user rather than to
 * this server's single IP. The API only believes it with TRUST_PROXY set.
 */
export async function forwardedFor(): Promise<Record<string, string>> {
  try {
    const h = await headers();
    const chain = h.get("x-forwarded-for") ?? h.get("x-real-ip");
    return chain ? { "X-Forwarded-For": chain } : {};
  } catch {
    return {}; // outside a request (e.g. build time)
  }
}

/**
 * State-changing requests must come from our own pages. Cookies are
 * SameSite=Lax, which already stops cross-site POSTs from *sending* the
 * session; this also stops them from *setting* one (login CSRF) and covers
 * same-site subdomains. Browsers always send Origin on cross-origin POSTs.
 */
export function rejectCrossSite(request: Request): NextResponse | null {
  if (["GET", "HEAD", "OPTIONS"].includes(request.method)) return null;
  const origin = request.headers.get("origin");
  const fetchSite = request.headers.get("sec-fetch-site");
  // Compare hosts, not full origins: behind TLS termination request.url can say http:// or an internal host.
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? new URL(request.url).host;
  let sameOrigin: boolean;
  if (origin) {
    try {
      sameOrigin = new URL(origin).host === host;
    } catch {
      sameOrigin = false; // "null" and other opaque origins
    }
  } else {
    sameOrigin = fetchSite === null || fetchSite === "same-origin" || fetchSite === "none";
  }
  return sameOrigin ? null : NextResponse.json({ message: "Cross-site request refused." }, { status: 403 });
}
