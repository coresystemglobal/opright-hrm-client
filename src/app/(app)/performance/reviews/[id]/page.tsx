// Stitch screen "Performance Review", backed by /api/v1/performance/reviews/:id.
import type { Metadata } from "next";
import Link from "next/link";
import { getSession, serverApi } from "@/lib/server/api";
import { fmtDate, fullName, titleCase } from "@/lib/format";
import type { Review } from "@/lib/types";
import { Avatar } from "@/components/ui/Avatar";
import { Page, ProgressBar, StatusChip } from "@/components/ui/kit";
import { ReviewForm } from "@/components/performance/ReviewForm";

export const metadata: Metadata = { title: "Performance review" };

export default async function PerformanceReviewPage({ params }: PageProps<"/performance/reviews/[id]">) {
  const { id } = await params;
  const [session, review] = await Promise.all([getSession(), serverApi<Review>(`api/v1/performance/reviews/${id}`)]);
  const me = session.employee?.id;
  const isReviewer = review.reviewer.id === me;
  const isSubject = review.employee.id === me && review.type !== "SELF";
  const submitted = review.status === "SUBMITTED" || review.status === "ACKNOWLEDGED";
  const cycleOpen = review.cycle.status === "ACTIVE" || review.cycle.status === "CALIBRATION";
  const due = review.type === "SELF" ? review.cycle.selfReviewDue : review.cycle.managerReviewDue;

  return (
    <Page>
      <Link href="/performance/cycles" className="mb-md inline-flex items-center gap-xs font-footnote text-footnote text-on-surface-variant hover:text-primary">
        <span className="material-symbols-outlined text-[18px]">arrow_back</span>Review cycles
      </Link>
      <div className="mb-lg flex flex-col justify-between gap-md md:flex-row md:items-start">
        <div>
          <span className="mb-xs inline-block rounded-full bg-secondary-container/40 px-sm py-[2px] font-footnote text-[12px] font-semibold text-on-secondary-container">{titleCase(review.type)} review</span>
          <h1 className="font-title-1 text-title-1 text-on-surface">{review.cycle.name}</h1>
          <p className="flex items-center gap-xs font-headline text-headline text-primary">
            <span className="material-symbols-outlined">person</span>
            {review.type === "SELF" ? "Self assessment" : `Reviewing: ${fullName(review.employee)}`}
          </p>
        </div>
        <div className="text-right">
          <StatusChip status={review.status} />
          {due && <p className="mt-xs font-footnote text-footnote text-on-surface-variant">Due {fmtDate(due)}</p>}
          {review.overallRating !== null && submitted && <p className="font-title-2 text-title-2 text-on-surface">{review.overallRating.toFixed(1)} / 5</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-lg lg:grid-cols-[1fr_18rem]">
        <ReviewForm
          reviewId={review.id}
          competencies={review.cycle.competencies}
          initial={{ ratings: review.ratings, strengths: review.strengths, improvements: review.improvements }}
          readOnly={!isReviewer || submitted || !cycleOpen}
          canAcknowledge={isSubject && review.status === "SUBMITTED"}
        />
        <aside className="flex flex-col gap-md">
          <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
            <div className="flex items-center gap-sm">
              <Avatar src={review.employee.avatarUrl} firstName={review.employee.firstName} lastName={review.employee.lastName} size={44} />
              <div>
                <p className="font-headline text-headline text-on-surface">{fullName(review.employee)}</p>
                <p className="font-footnote text-footnote text-on-surface-variant">{review.employee.jobTitle}</p>
              </div>
            </div>
            {review.type !== "SELF" && <p className="mt-sm font-footnote text-footnote text-on-surface-variant">Reviewer: {fullName(review.reviewer)}</p>}
          </section>
          <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
            <h2 className="mb-sm font-headline text-headline text-on-surface">Goals this period</h2>
            {review.goals?.length ? (
              <ul className="flex flex-col gap-sm">
                {review.goals.map((g) => (
                  <li key={g.id}>
                    <p className="mb-1 font-body text-footnote text-on-surface">{g.title}</p>
                    <ProgressBar value={g.progress} tone={g.status === "COMPLETED" ? "bg-success" : "bg-primary-container"} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="font-footnote text-footnote text-on-surface-variant">No goals recorded.</p>
            )}
          </section>
          <section className="rounded-xl bg-surface-container-low p-md font-footnote text-footnote text-on-surface-variant">
            <p className="mb-xs font-semibold text-on-surface">Rating scale</p>
            <ol className="flex flex-col gap-0.5">
              {["Needs improvement", "Developing", "Meets expectations", "Exceeds expectations", "Outstanding"].map((l, i) => (
                <li key={l}>{i + 1} – {l}</li>
              ))}
            </ol>
          </section>
        </aside>
      </div>
    </Page>
  );
}
