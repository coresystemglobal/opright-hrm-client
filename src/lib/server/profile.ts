import "server-only";
import { notFound } from "next/navigation";
import { getSession, isHrRole, serverApi, ServerApiError } from "./api";
import { fullName } from "../format";
import type { Department, EmployeeDetail, EmployeeListItem, Paged } from "../types";

/** Everything the profile tabs need: the employee, who is looking, and pick-lists for the edit form. */
export async function loadProfile(id: string) {
  const [session, employee] = await Promise.all([
    getSession(),
    serverApi<EmployeeDetail>(`api/v1/employees/${id}`).catch((error) => {
      // Malformed id, someone outside your scope, or no such person: all read as "not found".
      if (error instanceof ServerApiError && [400, 403, 404].includes(error.status)) notFound();
      throw error;
    }),
  ]);
  const canHr = isHrRole(session.user.role);
  const isSelf = session.employee?.id === employee.id;
  const isManager = employee.managerId !== null && session.employee?.id === employee.managerId;

  let departments: { id: string; name: string }[] = [];
  let managers: { id: string; name: string }[] = [];
  if (canHr) {
    const [d, m] = await Promise.all([serverApi<Department[]>("api/v1/departments"), serverApi<Paged<EmployeeListItem>>("api/v1/employees?limit=100")]);
    departments = d.map((x) => ({ id: x.id, name: x.name }));
    managers = m.data.map((x) => ({ id: x.id, name: fullName(x) }));
  }
  return { session, employee, canHr, isSelf, canSeePrivate: canHr || isSelf || isManager, departments, managers };
}
