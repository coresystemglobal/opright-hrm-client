// Stitch screen "Candidate Profile", backed by /api/v1/applications/:id.
import type { Metadata } from "next";
import Link from "next/link";
import { serverApi } from "@/lib/server/api";
import { fmtDate, fullName, timeAgo, titleCase } from "@/lib/format";
import { Avatar } from "@/components/ui/Avatar";
import { Page, StatusChip } from "@/components/ui/kit";
import { AddNote, CandidateActions, RateCandidate } from "@/components/recruitment/CandidateActions";

export const metadata: Metadata = { title: "Candidate" };

type Detail = {
  id: string;
  stage: string;
  rating: number | null;
  appliedAt: string;
  coverLetter: string | null;
  rejectionReason: string | null;
  nextStages: string[];
  candidate: {
    id: string; firstName: string; lastName: string; email: string; phone: string | null; linkedinUrl: string | null; portfolioUrl: string | null; currentTitle: string | null; currentCompany: string | null; source: string | null; tags: string[];
    attachments: { id: string; fileName: string; fileType: string }[];
    applications: { id: string; stage: string; job: { id: string; title: string } }[];
  };
  job: { id: string; title: string; department: string | null; location: string };
  activities: { id: string; action: string; metadata: { from?: string; to?: string; reason?: string; source?: string }; createdAt: string; user: { firstName: string; lastName: string } }[];
  interviews: { id: string; title: string; scheduledAt: string; duration: number; status: string; meetingUrl: string | null }[];
  comments: { id: string; content: string; createdAt: string; user: { id: string; firstName: string; lastName: string; avatarUrl: string | null } }[];
};

function activityText(a: Detail["activities"][number]) {
  if (a.action === "stage_changed") return `Moved from ${titleCase(a.metadata.from)} to ${titleCase(a.metadata.to)}${a.metadata.reason ? ` (${a.metadata.reason})` : ""}`;
  if (a.action === "application_created") return `Applied via ${a.metadata.source ?? "manual entry"}`;
  return titleCase(a.action);
}

export default async function CandidateProfilePage({ params }: PageProps<"/recruitment/candidates/[id]">) {
  const { id } = await params;
  const d = await serverApi<Detail>(`api/v1/applications/${id}`);
  const c = d.candidate;
  const next = d.interviews.find((i) => i.status === "SCHEDULED" && new Date(i.scheduledAt) > new Date());
  const other = c.applications.filter((a) => a.id !== d.id);

  return (
    <Page>
      <nav className="mb-md flex items-center gap-xs font-footnote text-footnote text-on-surface-variant">
        <Link href="/recruitment/pipeline" className="hover:text-primary">Candidates</Link>
        <span className="material-symbols-outlined text-[16px]">chevron_right</span>
        <Link href={`/recruitment/pipeline?job=${d.job.id}`} className="hover:text-primary">{d.job.title}</Link>
      </nav>

      <section className="relative mb-lg overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg card-shadow">
        <div className="absolute right-0 top-0 h-64 w-64 -translate-y-1/2 translate-x-1/3 rounded-full bg-secondary-container opacity-20 blur-3xl" />
        <div className="relative flex flex-col gap-md md:flex-row md:items-center">
          <Avatar firstName={c.firstName} lastName={c.lastName} size={80} />
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-sm">
              <h1 className="font-title-1 text-title-1 text-on-surface">{c.firstName} {c.lastName}</h1>
              <StatusChip status={d.stage} />
            </div>
            <p className="font-headline text-headline text-on-surface-variant">Applying for: <span className="text-on-surface">{d.job.title}</span></p>
            <p className="mt-xs flex flex-wrap gap-md font-footnote text-footnote text-on-surface-variant">
              <a href={`mailto:${c.email}`} className="flex items-center gap-1 hover:text-primary"><span className="material-symbols-outlined text-[16px]">mail</span>{c.email}</a>
              {c.phone && <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">call</span>{c.phone}</span>}
              {c.linkedinUrl && <a href={c.linkedinUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-primary"><span className="material-symbols-outlined text-[16px]">link</span>LinkedIn</a>}
              <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[16px]">schedule</span>Applied {timeAgo(d.appliedAt)}</span>
            </p>
          </div>
          <div className="flex flex-col items-start gap-sm md:items-end">
            <RateCandidate applicationId={d.id} rating={d.rating} />
            <CandidateActions applicationId={d.id} nextStages={d.nextStages} />
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-lg lg:grid-cols-[1fr_20rem]">
        <div className="flex flex-col gap-lg">
          <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg card-shadow">
            <h2 className="mb-md font-title-3 text-title-3 text-on-surface">Profile</h2>
            <dl className="grid grid-cols-1 gap-md sm:grid-cols-3">
              <div><dt className="font-footnote text-footnote text-on-surface-variant">Current role</dt><dd className="font-body text-body text-on-surface">{c.currentTitle ?? "—"}</dd></div>
              <div><dt className="font-footnote text-footnote text-on-surface-variant">Company</dt><dd className="font-body text-body text-on-surface">{c.currentCompany ?? "—"}</dd></div>
              <div><dt className="font-footnote text-footnote text-on-surface-variant">Source</dt><dd className="font-body text-body text-on-surface">{c.source ?? "—"}</dd></div>
            </dl>
            {d.coverLetter && (
              <>
                <h3 className="mb-xs mt-lg font-headline text-headline text-on-surface">Cover letter</h3>
                <p className="whitespace-pre-line font-body text-body text-on-surface">{d.coverLetter}</p>
              </>
            )}
            {c.attachments.length > 0 && (
              <ul className="mt-lg flex flex-wrap gap-sm">
                {c.attachments.map((a) => (
                  <li key={a.id} className="flex items-center gap-xs rounded-lg bg-surface-container-high px-sm py-1 font-footnote text-footnote text-on-surface">
                    <span className="material-symbols-outlined text-[16px]">description</span>{a.fileName}
                  </li>
                ))}
              </ul>
            )}
            {other.length > 0 && (
              <p className="mt-lg font-footnote text-footnote text-on-surface-variant">
                Also applied to:{" "}
                {other.map((a, i) => (
                  <span key={a.id}>
                    {i > 0 && ", "}
                    <Link href={`/recruitment/candidates/${a.id}`} className="text-primary hover:underline">{a.job.title}</Link> ({titleCase(a.stage)})
                  </span>
                ))}
              </p>
            )}
          </section>

          <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg card-shadow">
            <h2 className="mb-md border-b border-outline-variant pb-sm font-title-3 text-title-3 text-on-surface">Journey</h2>
            <ol className="relative flex flex-col gap-md border-l border-outline-variant pl-lg">
              {d.activities.map((a, i) => (
                <li key={a.id} className="relative">
                  <span className={`absolute -left-[29px] top-1 h-3 w-3 rounded-full ${i === 0 ? "bg-primary-container ring-4 ring-primary-container/20" : "bg-outline-variant"}`} />
                  <p className="font-headline text-footnote text-on-surface">{activityText(a)}</p>
                  <p className="font-footnote text-[12px] text-on-surface-variant">{fmtDate(a.createdAt, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · {fullName(a.user)}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="flex flex-col gap-lg">
          <section className={`rounded-xl p-md ${next ? "bg-gradient-to-br from-primary-container to-primary text-on-primary shadow-level-2" : "border border-outline-variant/50 bg-surface-container-lowest"}`}>
            <h2 className="mb-sm flex items-center gap-xs font-headline text-headline"><span className="material-symbols-outlined">event</span>Up Next</h2>
            {next ? (
              <>
                <p className="font-headline text-headline">{next.title}</p>
                <p className="font-footnote text-footnote opacity-90">{fmtDate(next.scheduledAt, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · {next.duration} min</p>
                {next.meetingUrl && <a href={next.meetingUrl} target="_blank" rel="noreferrer" className="mt-sm inline-block rounded-lg bg-surface-container-lowest px-md py-1.5 font-headline text-footnote text-primary">Join meeting</a>}
              </>
            ) : (
              <p className="font-footnote text-footnote text-on-surface-variant">No interview scheduled.</p>
            )}
          </section>

          <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
            <h2 className="mb-sm font-title-3 text-title-3 text-on-surface">Evaluation Notes</h2>
            <AddNote applicationId={d.id} />
            <ul className="mt-md flex flex-col gap-sm">
              {d.comments.map((cm) => (
                <li key={cm.id} className="rounded-lg border border-outline-variant/40 p-sm">
                  <p className="mb-xs flex items-center justify-between font-footnote text-[12px] text-on-surface-variant">
                    <span className="font-semibold text-on-surface">{fullName(cm.user)}</span>
                    {timeAgo(cm.createdAt)}
                  </p>
                  <p className="font-body text-footnote text-on-surface">{cm.content}</p>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </Page>
  );
}
