// Stitch screen "Benefit Enrollment", backed by /api/v1/benefits.
import type { Metadata } from "next";
import Link from "next/link";
import { serverApi } from "@/lib/server/api";
import type { BenefitPlan } from "@/lib/types";
import { EnrollmentFlow } from "@/components/benefits/EnrollmentFlow";

export const metadata: Metadata = { title: "Benefit enrollment" };

export default async function BenefitEnrollmentPage({ searchParams }: PageProps<"/benefits/enroll">) {
  const { plan } = await searchParams;
  const plans = await serverApi<BenefitPlan[]>("api/v1/benefits/plans");
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-outline-variant/40 bg-surface/80 px-margin-mobile backdrop-blur md:px-margin-desktop">
        <Link href="/benefits" className="flex items-center gap-sm font-headline text-headline text-on-surface hover:text-primary">
          <span className="material-symbols-outlined">arrow_back</span>
          Benefit Enrollment
        </Link>
      </header>
      <main className="mx-auto max-w-5xl px-margin-mobile py-lg md:px-margin-desktop">
        <EnrollmentFlow plans={plans} initialPlanId={typeof plan === "string" ? plan : undefined} />
      </main>
    </div>
  );
}
