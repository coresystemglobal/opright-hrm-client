// Stitch screen "Edit Job Posting", backed by /jobs/:id.
import type { Metadata } from "next";
import Link from "next/link";
import { serverApi } from "@/lib/server/api";
import { fmtDate, titleCase } from "@/lib/format";
import type { Job, Paged } from "@/lib/types";
import { ActionButton } from "@/components/ui/ActionButton";
import { Page, StatusChip, primaryButton, secondaryButton } from "@/components/ui/kit";
import { JobForm } from "@/components/recruitment/JobForm";
import { BarList } from "@/components/charts/Charts";

export const metadata: Metadata = { title: "Job detail" };

type Stats = { totalApplications: number; stageBreakdown: { stage: string; count: number }[] };

export default async function JobDetailPage({ params }: PageProps<"/recruitment/jobs/[id]">) {
  const { id } = await params;
  const [job, stats, all] = await Promise.all([serverApi<Job>(`api/v1/jobs/${id}`), serverApi<Stats>(`api/v1/jobs/${id}/statistics`), serverApi<Paged<Job>>("api/v1/jobs?limit=100")]);
  const departments = [...new Set(all.data.map((j) => j.department).filter(Boolean))] as string[];

  return (
    <Page>
      <Link href="/recruitment" className="mb-md inline-flex items-center gap-xs font-footnote text-footnote text-on-surface-variant hover:text-primary">
        <span className="material-symbols-outlined text-[18px]">arrow_back</span>Jobs board
      </Link>
      <div className="mb-lg flex flex-col justify-between gap-md md:flex-row md:items-end">
        <div>
          <h1 className="font-title-1 text-title-1 text-on-surface">{job.title}</h1>
          <p className="text-on-surface-variant">
            {job.department ? `${job.department} · ` : ""}
            {job.location} · {titleCase(job.employmentType)}
          </p>
        </div>
        <div className="flex flex-wrap gap-sm">
          <Link href={`/recruitment/pipeline?job=${job.id}`} className={secondaryButton}>
            <span className="material-symbols-outlined text-[20px]">view_kanban</span>Candidates ({stats.totalApplications})
          </Link>
          {job.status === "DRAFT" && (
            <ActionButton path={`api/v1/jobs/${job.id}/publish`} success="Job published" className={primaryButton}>
              <span className="material-symbols-outlined text-[20px]">campaign</span>Publish
            </ActionButton>
          )}
          {job.status === "PUBLISHED" && (
            <ActionButton path={`api/v1/jobs/${job.id}/close`} confirm="Close this job to new candidates?" success="Job closed" className={secondaryButton}>
              Close job
            </ActionButton>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-lg lg:grid-cols-[1fr_20rem]">
        <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg card-shadow">
          <h2 className="mb-md font-title-3 text-title-3 text-on-surface">Basic Information</h2>
          <JobForm job={job} departments={departments} />
        </section>
        <aside className="flex flex-col gap-lg">
          <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
            <h2 className="mb-sm font-headline text-headline text-on-surface">Status & Settings</h2>
            <dl className="flex flex-col gap-sm font-body text-footnote">
              <div className="flex items-center justify-between"><dt className="text-on-surface-variant">Current status</dt><dd><StatusChip status={job.status} /></dd></div>
              <div className="flex justify-between"><dt className="text-on-surface-variant">Created</dt><dd className="text-on-surface">{fmtDate(job.createdAt)}</dd></div>
              {job.publishedAt && <div className="flex justify-between"><dt className="text-on-surface-variant">Published</dt><dd className="text-on-surface">{fmtDate(job.publishedAt)}</dd></div>}
              <div className="flex justify-between"><dt className="text-on-surface-variant">Experience</dt><dd className="text-on-surface">{titleCase(job.experienceLevel)}</dd></div>
            </dl>
          </section>
          <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
            <h2 className="mb-sm font-headline text-headline text-on-surface">Pipeline</h2>
            {stats.totalApplications ? (
              <BarList label="Candidates by stage" data={stats.stageBreakdown.map((s) => ({ label: titleCase(s.stage), value: s.count }))} />
            ) : (
              <p className="font-footnote text-footnote text-on-surface-variant">No candidates yet.</p>
            )}
          </section>
        </aside>
      </div>
    </Page>
  );
}
