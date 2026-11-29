import { NextResponse, type NextRequest } from "next/server";
import { ACCESS_COOKIE, REFRESH_COOKIE, exchangeRefreshToken, sessionCookies } from "@/lib/server/tokens";

const PUBLIC_PATHS = ["/login", "/register", "/forgot-password", "/reset-password"];

/**
 * Runs before every page:
 * - sends visitors without a session to /login (authorization itself is enforced by the API);
 * - refreshes an expired access token so Server Components always render with a valid one.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const access = request.cookies.get(ACCESS_COOKIE)?.value;
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;

  let refreshed: ReturnType<typeof sessionCookies> | null = null;
  if (!access && refresh) {
    const tokens = await exchangeRefreshToken(refresh);
    if (tokens) {
      refreshed = sessionCookies(tokens);
      // Make the new token visible to this request's Server Components.
      request.cookies.set(ACCESS_COOKIE, tokens.accessToken);
      request.cookies.set(REFRESH_COOKIE, tokens.refreshToken);
    }
  }
  const hasSession = Boolean(access || refreshed);

  let response: NextResponse;
  if (pathname === "/") {
    response = NextResponse.redirect(new URL(hasSession ? "/dashboard" : "/login", request.url));
  } else if (!hasSession && !isPublic) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", pathname + search);
    response = NextResponse.redirect(url);
    // A dead refresh token would otherwise be retried on every request.
    if (refresh) response.cookies.delete(REFRESH_COOKIE);
  } else if (hasSession && isPublic && pathname !== "/reset-password") {
    response = NextResponse.redirect(new URL("/dashboard", request.url));
  } else {
    response = NextResponse.next({ request: { headers: request.headers } });
  }

  for (const cookie of refreshed ?? []) response.cookies.set(cookie);
  return response;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|images|fonts|favicon.ico).*)"],
};
