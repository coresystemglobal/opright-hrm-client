// Stitch screen "Active Job Postings", backed by /jobs and /api/v1/applications.
import type { Metadata } from "next";
import Link from "next/link";
import { serverApi, serverApiOr } from "@/lib/server/api";
import { titleCase, timeAgo } from "@/lib/format";
import type { Application, Job, Paged } from "@/lib/types";
import { EmptyState, Page, PageHeader, primaryButton } from "@/components/ui/kit";

export const metadata: Metadata = { title: "Jobs board" };

const TABS = [
  { key: "PUBLISHED", label: "Open" },
  { key: "DRAFT", label: "Drafts" },
  { key: "CLOSED", label: "Closed" },
];
const DEPT_TONE = ["bg-primary-container text-on-primary-container", "bg-secondary-container/50 text-on-secondary-container", "bg-surface-container-highest text-on-surface", "bg-error-container/60 text-on-error-container"];

export default async function JobsBoardPage({ searchParams }: PageProps<"/recruitment">) {
  const sp = await searchParams;
  const status = typeof sp.status === "string" ? sp.status : "PUBLISHED";
  const dept = typeof sp.department === "string" ? sp.department : "";
  const type = typeof sp.type === "string" ? sp.type : "";
  const [all, applications] = await Promise.all([
    serverApi<Paged<Job>>("api/v1/jobs?limit=100"),
    serverApiOr<Application[]>("api/v1/applications", []),
  ]);

  const counts = Object.fromEntries(TABS.map((t) => [t.key, all.data.filter((j) => j.status === t.key).length]));
  const departments = [...new Set(all.data.map((j) => j.department).filter(Boolean))] as string[];
  const types = [...new Set(all.data.map((j) => j.employmentType))];
  const jobs = all.data.filter((j) => j.status === status && (!dept || j.department === dept) && (!type || j.employmentType === type));
  const byJob = new Map<string, Application[]>();
  for (const a of applications) byJob.set(a.job.id, [...(byJob.get(a.job.id) ?? []), a]);
  const qs = (patch: Record<string, string>) => `?${new URLSearchParams({ status, ...(dept && { department: dept }), ...(type && { type }), ...patch }).toString()}`;

  return (
    <Page>
      <PageHeader
        title="Active Job Postings"
        subtitle="Manage and track open requisitions across all departments."
        actions={
          <>
            <Link href="/recruitment/pipeline" className="inline-flex items-center gap-sm rounded-lg border border-outline-variant/50 bg-surface-container-high px-md py-2 font-headline text-headline text-primary hover:bg-surface-variant">
              <span className="material-symbols-outlined">view_kanban</span>Pipeline
            </Link>
            <Link href="/recruitment/jobs/new" className={primaryButton}>
              <span className="material-symbols-outlined">add</span>New Job
            </Link>
          </>
        }
      />
      <div className="grid grid-cols-1 gap-lg lg:grid-cols-[16rem_1fr]">
        <aside className="h-max rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
          <div className="mb-sm flex items-center justify-between border-b border-outline-variant/40 pb-sm">
            <h2 className="font-headline text-headline text-on-surface">Filters</h2>
            {(dept || type) && <Link href={`?status=${status}`} className="font-footnote text-footnote text-primary hover:underline">Clear all</Link>}
          </div>
          <h3 className="mb-xs font-headline text-footnote text-on-surface">Department</h3>
          <ul className="mb-md flex flex-col gap-xs">
            {departments.map((d) => (
              <li key={d}>
                <Link href={qs({ department: dept === d ? "" : d })} className="flex items-center gap-sm font-body text-footnote text-on-surface">
                  <span className={`material-symbols-outlined text-[18px] ${dept === d ? "fill text-primary" : "text-outline"}`}>{dept === d ? "check_box" : "check_box_outline_blank"}</span>
                  {d} ({all.data.filter((j) => j.department === d).length})
                </Link>
              </li>
            ))}
          </ul>
          <h3 className="mb-xs font-headline text-footnote text-on-surface">Employment Type</h3>
          <ul className="flex flex-col gap-xs">
            {types.map((t) => (
              <li key={t}>
                <Link href={qs({ type: type === t ? "" : t })} className="flex items-center gap-sm font-body text-footnote text-on-surface">
                  <span className={`material-symbols-outlined text-[18px] ${type === t ? "fill text-primary" : "text-outline"}`}>{type === t ? "check_box" : "check_box_outline_blank"}</span>
                  {titleCase(t)}
                </Link>
              </li>
            ))}
          </ul>
        </aside>

        <div>
          <nav className="mb-md flex gap-lg border-b border-outline-variant/60">
            {TABS.map((t) => (
              <Link key={t.key} href={qs({ status: t.key })} className={`relative pb-sm font-headline text-headline ${status === t.key ? "text-primary" : "text-on-surface-variant hover:text-on-surface"}`}>
                {t.label} ({counts[t.key] ?? 0})
                {status === t.key && <span className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-primary" />}
              </Link>
            ))}
          </nav>
          {jobs.length ? (
            <div className="grid grid-cols-1 gap-gutter md:grid-cols-2">
              {jobs.map((j) => {
                const apps = byJob.get(j.id) ?? [];
                const cf = j.customFields as { workMode?: string };
                return (
                  <Link key={j.id} href={`/recruitment/jobs/${j.id}`} className="group flex flex-col rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow transition-colors hover:border-primary-container/50">
                    <div className="mb-md flex items-center justify-between">
                      {j.department ? (
                        <span className={`rounded-full px-sm py-[2px] font-footnote text-[11px] font-semibold uppercase tracking-wide ${DEPT_TONE[departments.indexOf(j.department) % DEPT_TONE.length]}`}>{j.department}</span>
                      ) : <span />}
                      <span className="material-symbols-outlined text-on-surface-variant opacity-0 transition-opacity group-hover:opacity-100">arrow_outward</span>
                    </div>
                    <h2 className="mb-xs font-title-3 text-title-3 text-on-surface group-hover:text-primary">{j.title}</h2>
                    <p className="mb-md flex flex-wrap gap-md font-footnote text-footnote text-on-surface-variant">
                      <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">location_on</span>{j.location}{cf.workMode === "REMOTE" ? " (Remote)" : ""}</span>
                      <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">schedule</span>{titleCase(j.employmentType)}</span>
                    </p>
                    <div className="mt-auto flex items-end justify-between border-t border-outline-variant/40 pt-sm">
                      <div>
                        <p className="font-footnote text-[11px] text-on-surface-variant">{j.status === "PUBLISHED" ? "Posted" : "Created"}</p>
                        <p className="font-headline text-footnote text-on-surface">{timeAgo(j.publishedAt ?? j.createdAt)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-footnote text-[11px] text-on-surface-variant">Candidates</p>
                        <p className="inline-block rounded-md bg-surface-container-high px-sm font-headline text-footnote text-on-surface">{apps.length}</p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <EmptyState icon="work" title={status === "PUBLISHED" ? "No open roles" : status === "DRAFT" ? "No drafts" : "No closed roles"} body="Create a job, then publish it to start receiving candidates." action={{ label: "New Job", href: "/recruitment/jobs/new" }} />
          )}
        </div>
      </div>
    </Page>
  );
}
