import "server-only";
import { forwardedFor } from "./request-guard";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ACCESS_COOKIE, BACKEND_URL } from "./session";
import { adaptApiResponse } from "../normalize";

export class ServerApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

/**
 * Fetches from the Nest API inside Server Components using the session's
 * access token (proxy.ts refreshes it before the page renders). An expired
 * session sends the user to sign in.
 */
export async function serverApi<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token) redirect("/login");

  let res: Response;
  try {
    res = await fetch(`${BACKEND_URL}/${path.replace(/^\//, "")}`, {
      ...init,
      headers: { Accept: "application/json", Authorization: `Bearer ${token}`, ...(await forwardedFor()), ...init.headers },
      cache: "no-store",
    });
  } catch {
    throw new ServerApiError("The HRMS API is unreachable.", 502);
  }
  if (res.status === 401) redirect("/login");
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    const message = Array.isArray(body?.message) ? body.message.join(" ") : body?.message;
    throw new ServerApiError(message ?? `Request failed (${res.status})`, res.status);
  }
  return adaptApiResponse(path, body) as T;
}

/** Like serverApi, but resolves to `fallback` on 403/404 (e.g. a screen the user's role can't load). */
export async function serverApiOr<T>(path: string, fallback: T): Promise<T> {
  try {
    return await serverApi<T>(path);
  } catch (error) {
    if (error instanceof ServerApiError && [403, 404].includes(error.status)) return fallback;
    throw error;
  }
}

export type Session = {
  user: { id: string; email: string; role: string; tenantId: string; firstName?: string | null; lastName?: string | null; avatarUrl?: string | null };
  employee: { id: string; firstName: string; lastName: string; jobTitle: string; avatarUrl: string | null } | null;
};

/** The signed-in user (from the token) plus their employee profile when one is linked. */
export async function getSession(): Promise<Session> {
  const user = await serverApi<Session["user"]>("api/v1/auth/me");
  const employee = await serverApiOr<Session["employee"]>("api/v1/employees/me", null);
  return { user, employee };
}

/** The leave requests a viewer decides: everyone's for ADMIN / HR_MANAGER, their direct reports' for everyone else. */
export const leaveQueuePath = (role: string, query = "") => `api/v1/leave/requests/${role === "ADMIN" || role === "HR_MANAGER" ? "all" : "team"}${query}`;

export const isHrRole = (role: string) => ["ADMIN", "HR_MANAGER", "HR_OFFICER"].includes(role);
export const isManagerRole = (role: string) => isHrRole(role) || role === "MANAGER" || role === "HIRING_MANAGER";
