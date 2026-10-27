import { rejectCrossSite } from "@/lib/server/request-guard";
import { NextResponse } from "next/server";
import { backendFetch, errorMessage, extractTokens, setSession } from "@/lib/server/session";

export async function POST(request: Request) {
  const refused = rejectCrossSite(request);
  if (refused) return refused;
  const payload = await request.json().catch(() => null);
  if (!payload) return NextResponse.json({ message: "Invalid request." }, { status: 400 });

  let res: Response;
  try {
    res = await backendFetch("/api/v1/auth/register", { method: "POST", body: JSON.stringify(payload) });
  } catch {
    return NextResponse.json({ message: "The HRMS API is unreachable. Try again shortly." }, { status: 502 });
  }

  const body = await res.json().catch(() => null);
  if (!res.ok) {
    return NextResponse.json({ message: errorMessage(body) ?? "Could not create your account." }, { status: res.status });
  }

  // Sign the user straight in when the API issues tokens on registration.
  const tokens = extractTokens(body);
  if (tokens) await setSession(tokens);
  return NextResponse.json({ ok: true, signedIn: Boolean(tokens) });
}
