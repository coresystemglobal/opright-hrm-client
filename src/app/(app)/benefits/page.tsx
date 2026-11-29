// Stitch screen "My Benefits", backed by /api/v1/benefits.
import type { Metadata } from "next";
import Link from "next/link";
import { serverApi, serverApiOr } from "@/lib/server/api";
import { fmtDate, fmtMoney, titleCase } from "@/lib/format";
import type { BenefitEnrollment, BenefitPlan } from "@/lib/types";
import { ActionButton } from "@/components/ui/ActionButton";
import { EmptyState, Page, PageHeader, StatusChip, ghostButton, primaryButton } from "@/components/ui/kit";

export const metadata: Metadata = { title: "My benefits" };

const ICON: Record<string, string> = { HEALTH: "health_and_safety", DENTAL: "dentistry", VISION: "visibility", RETIREMENT: "savings", LIFE: "favorite", WELLNESS: "self_improvement", OTHER: "card_giftcard" };
type Mine = { enrollments: (BenefitEnrollment & { plan: BenefitPlan })[]; summary: { activePlans: number; employeeCostPerPeriod: number; employerCostPerPeriod: number; dependents: number } };

export default async function MyBenefitsPage() {
  const [plans, mine] = await Promise.all([serverApi<BenefitPlan[]>("api/v1/benefits/plans"), serverApiOr<Mine | null>("api/v1/benefits/enrollments/me", null)]);
  const enrolledIds = new Set((mine?.enrollments ?? []).map((e) => e.planId));
  const available = plans.filter((p) => !enrolledIds.has(p.id));
  const enrolled = (mine?.enrollments ?? []).filter((e) => e.status !== "WAIVED");
  const dependents = [...new Map(enrolled.flatMap((e) => e.dependents.map((d) => [d.name, { ...d, plans: enrolled.filter((x) => x.dependents.some((y) => y.name === d.name)).map((x) => x.plan.name) }]))).values()];

  return (
    <Page>
      <PageHeader
        title="My Benefits"
        subtitle="Manage your healthcare, dental and retirement plans. Review your coverage, enroll in new options and update your dependents."
        actions={available.some((p) => p.enrollmentOpen) ? <Link href="/benefits/enroll" className={primaryButton}><span className="material-symbols-outlined">add</span>Enroll</Link> : undefined}
      />
      {mine && enrolled.length > 0 && (
        <p className="mb-md font-footnote text-footnote text-on-surface-variant">
          You pay <strong className="text-on-surface">{fmtMoney(mine.summary.employeeCostPerPeriod)}</strong> per pay period; your employer adds <strong className="text-on-surface">{fmtMoney(mine.summary.employerCostPerPeriod)}</strong>.
        </p>
      )}

      <h2 className="mb-sm font-title-3 text-title-3 text-on-surface">Enrolled Benefits</h2>
      {enrolled.length ? (
        <div className="mb-xl grid grid-cols-1 gap-gutter md:grid-cols-2 lg:grid-cols-3">
          {enrolled.map((e) => (
            <article key={e.id} className="flex flex-col rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
              <div className="mb-md flex items-start justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-fixed text-primary"><span className="material-symbols-outlined">{ICON[e.plan.category] ?? "card_giftcard"}</span></span>
                <StatusChip status={e.status} label={e.status === "PENDING" ? "Awaiting HR" : undefined} />
              </div>
              <h3 className="font-headline text-headline text-on-surface">{e.plan.name}</h3>
              <p className="mb-md font-footnote text-footnote text-on-surface-variant">{e.plan.provider ?? titleCase(e.plan.category)} · {titleCase(e.coverageLevel)}</p>
              <dl className="mt-auto grid grid-cols-2 gap-sm border-t border-outline-variant/40 pt-sm font-footnote text-footnote">
                <div><dt className="text-on-surface-variant">Your cost</dt><dd className="font-headline text-on-surface">{fmtMoney(e.employeeCost)}<span className="font-body text-on-surface-variant"> /period</span></dd></div>
                <div><dt className="text-on-surface-variant">Employer pays</dt><dd className="font-headline text-on-surface">{fmtMoney(e.employerCost)}</dd></div>
                <div className="col-span-2 text-on-surface-variant">Effective {fmtDate(e.effectiveDate)}</div>
              </dl>
            </article>
          ))}
        </div>
      ) : (
        <div className="mb-xl rounded-xl border border-dashed border-outline-variant"><EmptyState icon="health_and_safety" title="No active benefits" body="Choose a plan below to get covered." /></div>
      )}

      <div className="mb-sm flex items-center justify-between">
        <h2 className="font-title-3 text-title-3 text-on-surface">Available to Enroll</h2>
      </div>
      {available.length ? (
        <ul className="mb-xl grid grid-cols-1 gap-gutter md:grid-cols-2">
          {available.map((p) => {
            const from = Math.min(...p.coverageOptions.map((o) => o.employeeCost));
            return (
              <li key={p.id} className="flex items-center gap-md rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-container-high text-on-surface-variant"><span className="material-symbols-outlined">{ICON[p.category] ?? "card_giftcard"}</span></span>
                <div className="min-w-0 flex-1">
                  <p className="font-headline text-headline text-on-surface">{p.name}</p>
                  <p className="truncate font-footnote text-footnote text-on-surface-variant">{p.description ?? p.provider}</p>
                  <p className="font-footnote text-[12px] font-semibold text-on-surface">From {fmtMoney(from)}/period</p>
                </div>
                {p.enrollmentOpen ? (
                  <div className="flex flex-col gap-xs">
                    <Link href={`/benefits/enroll?plan=${p.id}`} className="rounded-lg bg-primary-container px-md py-1.5 text-center font-headline text-footnote text-on-primary-container">Enroll</Link>
                    {!p.myEnrollment && <ActionButton path={`api/v1/benefits/plans/${p.id}/waive`} success="Plan waived" className={ghostButton}>Waive</ActionButton>}
                  </div>
                ) : (
                  <span className="font-footnote text-footnote text-on-surface-variant">Enrollment closed</span>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mb-xl font-body text-body text-on-surface-variant">You&apos;re enrolled in every plan on offer.</p>
      )}

      <h2 className="mb-sm font-title-3 text-title-3 text-on-surface">Dependents</h2>
      <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow">
        {dependents.length ? (
          <ul className="divide-y divide-outline-variant/40">
            {dependents.map((d) => (
              <li key={d.name} className="flex items-center gap-md px-md py-sm">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-container-high font-headline text-footnote text-on-surface">{d.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}</span>
                <div>
                  <p className="font-headline text-footnote text-on-surface">{d.name}</p>
                  <p className="font-footnote text-[12px] text-on-surface-variant">{titleCase(d.relationship)} · Covered under {d.plans.join(", ")}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="p-md font-footnote text-footnote text-on-surface-variant">No dependents. Add them when you enroll in family coverage.</p>
        )}
      </section>
    </Page>
  );
}
