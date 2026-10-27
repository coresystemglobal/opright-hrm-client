import { rejectCrossSite } from "@/lib/server/request-guard";
import { NextResponse } from "next/server";
import { backendFetch, errorMessage, extractTokens, setSession } from "@/lib/server/session";

export async function POST(request: Request) {
  const refused = rejectCrossSite(request);
  if (refused) return refused;
  const { email, password } = await request.json().catch(() => ({}));
  if (!email || !password) {
    return NextResponse.json({ message: "Email and password are required." }, { status: 400 });
  }

  let res: Response;
  try {
    res = await backendFetch("/api/v1/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
  } catch {
    return NextResponse.json({ message: "The HRMS API is unreachable. Try again shortly." }, { status: 502 });
  }

  const body = await res.json().catch(() => null);
  if (!res.ok) {
    return NextResponse.json({ message: errorMessage(body) ?? "Invalid email or password." }, { status: res.status });
  }

  const tokens = extractTokens(body);
  if (!tokens) return NextResponse.json({ message: "Sign-in failed: the API returned no session." }, { status: 502 });

  await setSession(tokens);
  return NextResponse.json({ ok: true, user: body.user ?? null });
}
