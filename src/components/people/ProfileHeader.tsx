import Link from "next/link";
import type { EmployeeDetail } from "@/lib/types";
import { fullName, titleCase } from "@/lib/format";
import { Avatar } from "@/components/ui/Avatar";
import { StatusChip } from "@/components/ui/kit";
import { ProfileActions } from "./ProfileActions";

type Option = { id: string; name: string };

/** Profile hero (Stitch "Employee Profile") with the tab bar shared by every profile page. */
export function ProfileHeader({
  employee,
  tab,
  canHr,
  isSelf,
  departments,
  jobTitles,
  managers,
}: {
  employee: EmployeeDetail;
  tab: "overview" | "employment";
  canHr: boolean;
  isSelf: boolean;
  departments: Option[];
  jobTitles: { id: string; name: string; departmentId: string }[];
  managers: Option[];
}) {
  const tabs = [
    { key: "overview", label: "Overview", href: `/people/${employee.id}` },
    { key: "employment", label: "Employment", href: `/people/${employee.id}/employment` },
  ];
  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-md flex items-center gap-xs font-footnote text-footnote text-on-surface-variant">
        <Link href="/people" className="hover:text-primary">People</Link>
        {employee.department && (
          <>
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            <Link href={`/people?department=${employee.department.id}`} className="hover:text-primary">{employee.department.name}</Link>
          </>
        )}
        <span className="material-symbols-outlined text-[16px]">chevron_right</span>
        <span className="font-headline text-on-surface">{fullName(employee)}</span>
      </nav>

      <section className="relative mb-lg overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow">
        <div className="h-24 bg-gradient-to-r from-primary-fixed via-secondary-fixed/60 to-surface-container-low" />
        <div className="flex flex-col gap-md px-lg pb-lg md:flex-row md:items-end">
          <div className="relative -mt-12 shrink-0">
            <Avatar src={employee.avatarUrl} firstName={employee.firstName} lastName={employee.lastName} size={112} className="border-4 border-surface-container-lowest shadow-sm" />
            {employee.status === "ACTIVE" && <span className="absolute bottom-2 right-2 h-4 w-4 rounded-full border-2 border-surface-container-lowest bg-success" title="Active" />}
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-title-1 text-title-1 text-on-surface">{fullName(employee)}</h1>
            <p className="font-title-3 text-title-3 text-primary">{employee.jobTitle}</p>
            <div className="mt-sm flex flex-wrap items-center gap-xs">
              <span className="inline-flex items-center gap-1 rounded-full border border-outline-variant px-sm py-[2px] font-footnote text-[12px] text-on-surface-variant">
                <span className="material-symbols-outlined text-[14px]">badge</span>
                {employee.employeeNumber}
              </span>
              {employee.department && (
                <span className="inline-flex items-center gap-1 rounded-full border border-outline-variant px-sm py-[2px] font-footnote text-[12px] text-on-surface-variant">
                  <span className="material-symbols-outlined text-[14px]">apartment</span>
                  {employee.department.name}
                </span>
              )}
              {employee.location && (
                <span className="inline-flex items-center gap-1 rounded-full bg-secondary-container/30 px-sm py-[2px] font-footnote text-[12px] text-on-secondary-container">
                  <span className="material-symbols-outlined text-[14px]">location_on</span>
                  {employee.location}
                  {employee.workMode ? ` (${titleCase(employee.workMode)})` : ""}
                </span>
              )}
              <StatusChip status={employee.status} />
            </div>
          </div>
          <ProfileActions employee={employee} canHr={canHr} isSelf={isSelf} departments={departments} jobTitles={jobTitles} managers={managers} />
        </div>
      </section>

      <div className="mb-lg flex gap-lg overflow-x-auto border-b border-outline-variant/60" role="tablist">
        {tabs.map((t) => (
          <Link
            key={t.key}
            href={t.href}
            role="tab"
            aria-selected={tab === t.key}
            className={`relative whitespace-nowrap px-sm pb-sm font-headline text-headline transition-colors ${tab === t.key ? "text-primary" : "text-on-surface-variant hover:text-on-surface"}`}
          >
            {t.label}
            {tab === t.key && <span className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-primary" />}
          </Link>
        ))}
      </div>
    </>
  );
}
