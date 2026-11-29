import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession, serverApi } from "@/lib/server/api";
import type { JobTitle } from "@/lib/types";
import { Page, PageHeader } from "@/components/ui/kit";
import { StructureManager, type DepartmentRow } from "@/components/settings/StructureManager";

export const metadata: Metadata = { title: "Organization structure" };

export default async function OrganizationStructurePage() {
  const session = await getSession();
  // ORG_STRUCTURE_MANAGE: admins and HR managers.
  if (!["ADMIN", "HR_MANAGER"].includes(session.user.role)) redirect("/settings");
  const [departments, jobTitles] = await Promise.all([
    serverApi<{ id: string; name: string; code: string; employeeCount?: number }[]>("api/v1/departments"),
    serverApi<JobTitle[]>("api/v1/job-titles"),
  ]);
  const rows: DepartmentRow[] = departments.map((d) => ({ id: d.id, name: d.name, code: d.code, employeeCount: d.employeeCount ?? 0 }));
  return (
    <Page>
      <PageHeader title="Organization structure" subtitle="Departments and job titles. Every employee is filed under one of each." />
      <StructureManager
        departments={rows}
        jobTitles={jobTitles.map((t) => ({ id: t.id, name: t.name, code: t.code, departmentId: t.departmentId, departmentName: t.department?.name ?? null, isActive: t.isActive }))}
      />
    </Page>
  );
}
