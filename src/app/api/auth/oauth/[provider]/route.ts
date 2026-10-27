import { NextResponse } from "next/server";
import { PUBLIC_API_URL } from "@/lib/server/session";

const PROVIDERS = new Set(["google", "microsoft"]);

/** Starts social sign-in: the API redirects on to the provider and back to /api/auth/oauth/callback. */
export async function GET(request: Request, { params }: RouteContext<"/api/auth/oauth/[provider]">) {
  const { provider } = await params;
  if (!PROVIDERS.has(provider)) return NextResponse.redirect(new URL("/login?error=Unknown%20sign-in%20provider", request.url));
  return NextResponse.redirect(`${PUBLIC_API_URL}/api/v1/auth/${provider}`);
}
