// Stitch screen "Employee Directory" (list view), backed by /api/v1/employees.
import type { Metadata } from "next";
import Link from "next/link";
import { getSession, isHrRole } from "@/lib/server/api";
import { loadDirectory } from "@/lib/server/directory";
import { fullName } from "@/lib/format";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState, Page, PageHeader, StatusChip, primaryButton } from "@/components/ui/kit";
import { DirectoryControls, Pagination, ViewToggle } from "@/components/people/DirectoryControls";

export const metadata: Metadata = { title: "Employee directory" };

export default async function EmployeeDirectoryPage({ searchParams }: PageProps<"/people">) {
  const [session, { employees, departments, filtered }] = await Promise.all([getSession(), loadDirectory(await searchParams, 12)]);
  const hr = isHrRole(session.user.role);

  return (
    <Page>
      <PageHeader
        title="Employee Directory"
        subtitle={`Manage and view all team members across the organization.`}
        actions={
          <>
            <ViewToggle view="list" />
            {hr && (
              <Link href="/people/new" className={primaryButton}>
                <span className="material-symbols-outlined">add</span>
                Add Employee
              </Link>
            )}
          </>
        }
      />
      <DirectoryControls departments={departments} />

      <div className="overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow">
        {employees.data.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b border-outline-variant/50 bg-surface-container-low">
                <tr className="font-footnote text-footnote text-on-surface-variant">
                  <th className="px-md py-sm font-semibold">Name & Role</th>
                  <th className="px-md py-sm font-semibold">Department</th>
                  <th className="hidden px-md py-sm font-semibold md:table-cell">Contact</th>
                  <th className="px-md py-sm font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/40">
                {employees.data.map((e) => (
                  <tr key={e.id} className="group">
                    <td className="px-md py-sm">
                      <Link href={`/people/${e.id}`} className="flex items-center gap-md">
                        <Avatar src={e.avatarUrl} firstName={e.firstName} lastName={e.lastName} size={40} />
                        <span>
                          <span className="block font-headline text-headline text-on-surface group-hover:text-primary">{fullName(e)}</span>
                          <span className="block font-footnote text-footnote text-on-surface-variant">{e.jobTitle}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-md py-sm font-body text-body text-on-surface">{e.department?.name ?? <span className="text-on-surface-variant">—</span>}</td>
                    <td className="hidden px-md py-sm md:table-cell">
                      <a href={`mailto:${e.email}`} className="block font-body text-footnote text-on-surface hover:text-primary">{e.email}</a>
                      {e.phone && <span className="block font-footnote text-footnote text-on-surface-variant">{e.phone}</span>}
                    </td>
                    <td className="px-md py-sm">
                      <StatusChip status={e.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : filtered ? (
          <EmptyState icon="person_search" title="No matches" body="No one matches these filters. Try a different name or clear the filters." />
        ) : (
          <EmptyState icon="group_add" title="No employees yet" body="Add your first team member to get started." action={hr ? { label: "Add First Employee", href: "/people/new" } : undefined} />
        )}
        <div className="border-t border-outline-variant/40">
          <Pagination {...employees.meta} />
        </div>
      </div>
    </Page>
  );
}
