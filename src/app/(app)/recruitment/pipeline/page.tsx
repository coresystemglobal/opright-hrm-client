// Stitch screen "Applications Pipeline", backed by /api/v1/applications.
import type { Metadata } from "next";
import { serverApi, serverApiOr } from "@/lib/server/api";
import type { Application, Job, Paged } from "@/lib/types";
import { EmptyState, Page } from "@/components/ui/kit";
import { AddCandidateButton, PipelineBoard } from "@/components/recruitment/PipelineBoard";

export const metadata: Metadata = { title: "Applications pipeline" };

export default async function PipelinePage({ searchParams }: PageProps<"/recruitment/pipeline">) {
  const { job: jobId } = await searchParams;
  const selected = typeof jobId === "string" ? jobId : "";
  const [jobs, applications] = await Promise.all([
    serverApi<Paged<Job>>("api/v1/jobs?limit=100"),
    serverApiOr<Application[]>(`api/v1/applications${selected ? `?jobId=${selected}` : ""}`, []),
  ]);
  const openJobs = jobs.data.filter((j) => j.status !== "CLOSED");
  const job = jobs.data.find((j) => j.id === selected);

  return (
    <Page wide>
      <div className="mb-lg flex flex-col justify-between gap-md md:flex-row md:items-end">
        <div>
          <h1 className="font-title-1 text-title-1 text-on-surface">{job ? job.title : "All candidates"}</h1>
          <p className="text-on-surface-variant">{job ? `${job.location} · ${applications.length} candidates` : `${applications.length} candidates across ${openJobs.length} open roles`} · drag a card to move it.</p>
        </div>
        <div className="flex flex-wrap items-center gap-sm">
          <form action="" className="flex items-center gap-xs">
            <select name="job" defaultValue={selected} aria-label="Job" className="rounded-lg border border-outline-variant bg-surface-container-lowest py-2 pl-3 pr-8 font-body text-footnote text-on-surface">
              <option value="">All jobs</option>
              {jobs.data.map((j) => (
                <option key={j.id} value={j.id}>{j.title}</option>
              ))}
            </select>
            <button type="submit" className="rounded-lg bg-surface-container-high px-sm py-2 font-headline text-footnote text-primary hover:bg-surface-variant">Filter</button>
          </form>
          <AddCandidateButton jobs={openJobs.map((j) => ({ id: j.id, title: j.title }))} defaultJobId={selected || undefined} />
        </div>
      </div>
      {applications.length ? <PipelineBoard key={selected} applications={applications} /> : <EmptyState icon="person_search" title="No candidates yet" body="Add candidates to a job to start moving them through the pipeline." />}
    </Page>
  );
}
