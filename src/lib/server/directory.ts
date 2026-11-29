import "server-only";
import { serverApi } from "./api";
import type { Department, EmployeeListItem, Paged } from "../types";

/** Loads a page of the employee directory for the filters in the URL (shared by list and grid views). */
export async function loadDirectory(searchParams: Record<string, string | string[] | undefined>, limit: number) {
  const get = (k: string) => (typeof searchParams[k] === "string" ? (searchParams[k] as string) : "");
  const qs = new URLSearchParams({ limit: String(limit), page: get("page") || "1" });
  if (get("q")) qs.set("search", get("q"));
  if (get("department")) qs.set("departmentId", get("department"));
  if (get("status")) qs.set("employmentStatus", get("status"));
  const [employees, departments] = await Promise.all([
    serverApi<Paged<EmployeeListItem>>(`api/v1/employees?${qs.toString()}`),
    serverApi<Department[]>("api/v1/departments"),
  ]);
  return { employees, departments, filtered: Boolean(get("q") || get("department") || get("status")) };
}
