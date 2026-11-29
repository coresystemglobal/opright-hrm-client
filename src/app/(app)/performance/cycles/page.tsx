// Stitch screen "Review Cycles", backed by /api/v1/performance.
import type { Metadata } from "next";
import Link from "next/link";
import { getSession, isHrRole, serverApi, serverApiOr } from "@/lib/server/api";
import { fmtDate, fullName, titleCase } from "@/lib/format";
import type { Review, ReviewCycle } from "@/lib/types";
import { Avatar } from "@/components/ui/Avatar";
import { ActionButton } from "@/components/ui/ActionButton";
import { EmptyState, Page, PageHeader, ProgressBar, StatusChip, ghostButton, primaryButton } from "@/components/ui/kit";
import { NewCycleButton } from "@/components/performance/NewCycleButton";

export const metadata: Metadata = { title: "Review cycles" };

export default async function ReviewCyclesPage() {
  const session = await getSession();
  const hr = isHrRole(session.user.role);
  const [cycles, toWrite, aboutMe] = await Promise.all([
    serverApi<ReviewCycle[]>("api/v1/performance/cycles"),
    serverApiOr<Review[]>("api/v1/performance/reviews/me", []),
    serverApiOr<Review[]>("api/v1/performance/reviews/about-me", []),
  ]);
  const visible = hr ? cycles : cycles.filter((c) => c.status !== "DRAFT");

  return (
    <Page>
      <PageHeader title="Review Cycles" subtitle="Performance review periods and the reviews assigned to you." actions={hr ? <NewCycleButton /> : undefined} />

      {(toWrite.length > 0 || aboutMe.length > 0) && (
        <div className="mb-lg grid grid-cols-1 gap-gutter lg:grid-cols-2">
          <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow">
            <h2 className="border-b border-outline-variant/40 px-md py-sm font-title-3 text-title-3 text-on-surface">Reviews to write</h2>
            {toWrite.length ? (
              <ul className="divide-y divide-outline-variant/40">
                {toWrite.map((r) => {
                  const due = r.type === "SELF" ? r.cycle.selfReviewDue : r.cycle.managerReviewDue;
                  return (
                    <li key={r.id}>
                      <Link href={`/performance/reviews/${r.id}`} className="flex items-center gap-md px-md py-sm transition-colors hover:bg-surface-container-low">
                        <Avatar src={r.employee.avatarUrl} firstName={r.employee.firstName} lastName={r.employee.lastName} size={36} />
                        <div className="min-w-0 flex-1">
                          <p className="font-headline text-footnote text-on-surface">{r.type === "SELF" ? "Your self review" : fullName(r.employee)}</p>
                          <p className="font-footnote text-[12px] text-on-surface-variant">
                            {r.cycle.name}
                            {due ? ` · due ${fmtDate(due, { day: "numeric", month: "short" })}` : ""}
                          </p>
                        </div>
                        <StatusChip status={r.status} />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="p-md font-body text-footnote text-on-surface-variant">Nothing to write right now.</p>
            )}
          </section>
          <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow">
            <h2 className="border-b border-outline-variant/40 px-md py-sm font-title-3 text-title-3 text-on-surface">Feedback about me</h2>
            {aboutMe.length ? (
              <ul className="divide-y divide-outline-variant/40">
                {aboutMe.map((r) => (
                  <li key={r.id}>
                    <Link href={`/performance/reviews/${r.id}`} className="flex items-center gap-md px-md py-sm transition-colors hover:bg-surface-container-low">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-fixed font-headline text-footnote text-primary">{r.overallRating?.toFixed(1) ?? "–"}</span>
                      <div className="min-w-0 flex-1">
                        <p className="font-headline text-footnote text-on-surface">{r.cycle.name}</p>
                        <p className="font-footnote text-[12px] text-on-surface-variant">From {fullName(r.reviewer)}</p>
                      </div>
                      <StatusChip status={r.status === "SUBMITTED" ? "PENDING" : r.status} label={r.status === "SUBMITTED" ? "Read & acknowledge" : undefined} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="p-md font-body text-footnote text-on-surface-variant">Your manager&apos;s reviews will appear here once submitted.</p>
            )}
          </section>
        </div>
      )}

      {visible.length ? (
        <div className="grid grid-cols-1 gap-gutter md:grid-cols-2 lg:grid-cols-3">
          {visible.map((c) => (
            <article key={c.id} className={`relative flex flex-col overflow-hidden rounded-xl border p-md card-shadow ${c.status === "ACTIVE" ? "border-primary-container/40 bg-gradient-to-br from-primary-fixed/40 to-surface-container-lowest" : "border-outline-variant/50 bg-surface-container-lowest"}`}>
              <div className="mb-sm flex items-center justify-between">
                <StatusChip status={c.status} />
                <span className="font-footnote text-[12px] text-on-surface-variant">{titleCase(c.type)}</span>
              </div>
              <h2 className="font-title-3 text-title-3 text-on-surface">{c.name}</h2>
              <p className="mb-md flex items-center gap-xs font-footnote text-footnote text-on-surface-variant">
                <span className="material-symbols-outlined text-[16px]">date_range</span>
                {fmtDate(c.startDate, { day: "numeric", month: "short" })} – {fmtDate(c.endDate)}
              </p>
              {c.status !== "DRAFT" && (
                <div className="mb-md">
                  <div className="mb-xs flex justify-between font-footnote text-footnote">
                    <span className="font-semibold text-on-surface">{c.progress.percent}% complete</span>
                    <span className="text-on-surface-variant">{c.progress.submitted} / {c.progress.total} reviews</span>
                  </div>
                  <ProgressBar value={c.progress.percent} tone={c.status === "COMPLETED" ? "bg-success" : "bg-primary-container"} />
                </div>
              )}
              {c.status === "DRAFT" && <p className="mb-md font-footnote text-footnote text-on-surface-variant">Competencies: {c.competencies.join(", ")}</p>}
              {hr && (
                <div className="mt-auto flex flex-wrap justify-end gap-xs">
                  {c.status === "DRAFT" && (
                    <ActionButton path={`api/v1/performance/cycles/${c.id}/activate`} method="PATCH" confirm="Launch and notify everyone?" success="Cycle launched. Reviews created and people notified." className={primaryButton}>
                      <span className="material-symbols-outlined text-[18px]">rocket_launch</span>Launch
                    </ActionButton>
                  )}
                  {(c.status === "ACTIVE" || c.status === "CALIBRATION") && (
                    <ActionButton path={`api/v1/performance/cycles/${c.id}/close`} method="PATCH" confirm="Close this cycle?" success="Cycle completed" className={ghostButton}>Complete</ActionButton>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      ) : (
        <EmptyState icon="rate_review" title="No review cycles yet" body={hr ? "Create a cycle to start collecting self and manager reviews." : "Your organization hasn't started a review cycle."} />
      )}
    </Page>
  );
}
