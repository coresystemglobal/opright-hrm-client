import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { ACCESS_COOKIE, BACKEND_URL, refreshSession } from "@/lib/server/session";
import { forwardedFor, rejectCrossSite } from "@/lib/server/request-guard";

/**
 * Forwards browser calls to the Nest API, attaching the access token from the
 * httpOnly session cookie and refreshing it once on a 401.
 */
async function forward(request: NextRequest, { params }: RouteContext<"/api/backend/[...path]">) {
  const refused = rejectCrossSite(request);
  if (refused) return refused;
  const { path } = await params;
  const clientIp = await forwardedFor();
  const target = `${BACKEND_URL}/${path.map(encodeURIComponent).join("/")}${request.nextUrl.search}`;
  const body = ["GET", "HEAD"].includes(request.method) ? undefined : await request.arrayBuffer();

  const send = (token?: string) =>
    fetch(target, {
      method: request.method,
      headers: {
        "Content-Type": request.headers.get("content-type") ?? "application/json",
        Accept: "application/json",
        ...clientIp,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body,
      cache: "no-store",
    });

  let res: Response;
  try {
    res = await send((await cookies()).get(ACCESS_COOKIE)?.value);
    if (res.status === 401) {
      const fresh = await refreshSession();
      if (fresh) res = await send(fresh);
    }
  } catch {
    return NextResponse.json({ message: "The HRMS API is unreachable." }, { status: 502 });
  }

  return new NextResponse(res.body, {
    status: res.status,
    headers: { "Content-Type": res.headers.get("content-type") ?? "application/json" },
  });
}

export { forward as GET, forward as POST, forward as PUT, forward as PATCH, forward as DELETE };
