// Stitch screen "Employee Directory" (grid view), backed by /api/v1/employees.
import type { Metadata } from "next";
import Link from "next/link";
import { getSession, isHrRole } from "@/lib/server/api";
import { loadDirectory } from "@/lib/server/directory";
import { fullName } from "@/lib/format";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState, Page, PageHeader, StatusChip, primaryButton } from "@/components/ui/kit";
import { DirectoryControls, Pagination, ViewToggle } from "@/components/people/DirectoryControls";

export const metadata: Metadata = { title: "Employee directory" };

export default async function EmployeeDirectoryGridPage({ searchParams }: PageProps<"/people/grid">) {
  const [session, { employees, departments, filtered }] = await Promise.all([getSession(), loadDirectory(await searchParams, 16)]);
  const hr = isHrRole(session.user.role);

  return (
    <Page>
      <PageHeader
        title="Employee Directory"
        subtitle={`${employees.meta.total} employee${employees.meta.total === 1 ? "" : "s"} found`}
        actions={
          <>
            <ViewToggle view="grid" />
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

      {employees.data.length ? (
        <div className="grid grid-cols-1 gap-gutter sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {employees.data.map((e) => (
            <article key={e.id} className="flex flex-col items-center rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md text-center card-shadow">
              <Avatar src={e.avatarUrl} firstName={e.firstName} lastName={e.lastName} size={80} className="mb-sm" />
              <h2 className="font-headline text-headline text-on-surface">{fullName(e)}</h2>
              <p className="mb-sm font-footnote text-footnote text-on-surface-variant">{e.jobTitle}</p>
              <div className="mb-md flex flex-wrap justify-center gap-xs">
                {e.department && <span className="rounded-full bg-primary-fixed px-sm py-[2px] font-footnote text-[11px] font-semibold uppercase tracking-wide text-on-primary-fixed-variant">{e.department.name}</span>}
                {e.status !== "ACTIVE" && <StatusChip status={e.status} />}
              </div>
              <div className="mt-auto grid w-full grid-cols-2 gap-sm">
                <a href={`mailto:${e.email}`} className="rounded-lg bg-surface-container-high py-1.5 font-headline text-footnote text-primary transition-colors hover:bg-surface-variant">
                  Email
                </a>
                <Link href={`/people/${e.id}`} className="rounded-lg bg-primary-container py-1.5 font-headline text-footnote text-on-primary-container transition-opacity hover:opacity-90">
                  Profile
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : filtered ? (
        <EmptyState icon="person_search" title="No matches" body="No one matches these filters." />
      ) : (
        <EmptyState icon="group_add" title="No employees yet" action={hr ? { label: "Add First Employee", href: "/people/new" } : undefined} />
      )}
      <Pagination {...employees.meta} />
    </Page>
  );
}
