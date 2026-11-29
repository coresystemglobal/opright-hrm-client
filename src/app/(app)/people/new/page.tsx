import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession, isHrRole, serverApi } from "@/lib/server/api";
import { fullName } from "@/lib/format";
import type { Department, EmployeeListItem, JobTitle, Paged } from "@/lib/types";
import { Page, PageHeader } from "@/components/ui/kit";
import { EmployeeForm } from "@/components/people/EmployeeForm";

export const metadata: Metadata = { title: "Add employee" };

export default async function NewEmployeePage() {
  const session = await getSession();
  if (!isHrRole(session.user.role)) redirect("/people");
  const [departments, jobTitles, people] = await Promise.all([serverApi<Department[]>("api/v1/departments"), serverApi<JobTitle[]>("api/v1/job-titles"), serverApi<Paged<EmployeeListItem>>("api/v1/employees?limit=100")]);
  return (
    <Page>
      <PageHeader title="Add Employee" subtitle="They start with a default onboarding checklist. You can give them a login from their profile." />
      <div className="max-w-[48rem] overflow-clip rounded-xl border border-outline-variant/50 bg-surface-container-lowest px-lg pt-lg pb-[max(var(--spacing-md),env(safe-area-inset-bottom))] card-shadow">
        <EmployeeForm mode="hr" departments={departments.map((d) => ({ id: d.id, name: d.name }))} jobTitles={jobTitles.filter((t) => t.isActive).map((t) => ({ id: t.id, name: t.name, departmentId: t.departmentId }))} managers={people.data.map((p) => ({ id: p.id, name: fullName(p) }))} />
      </div>
    </Page>
  );
}
