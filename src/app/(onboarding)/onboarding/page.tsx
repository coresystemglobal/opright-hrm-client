// Stitch screen "Employee Onboarding" — onboarding tasks endpoint not yet in backend.
import type { Metadata } from "next";
import Link from "next/link";
import { serverApiOr } from "@/lib/server/api";
import type { EmployeeDetail } from "@/lib/types";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";
import "../../(auth)/register/styles.css";

export const metadata: Metadata = { title: "Employee onboarding" };

type Tasks = { tasks: { id: string; title: string; description: string | null; category: string; completedAt: string | null }[] };

export default async function OnboardingPage() {
  const me = await serverApiOr<EmployeeDetail | null>("api/v1/employees/me", null);
  // Onboarding tasks endpoint not yet implemented in backend; fallback to empty array
  const tasks = me ? await serverApiOr<Tasks>(`api/v1/employees/${me.id}/onboarding-tasks`, { tasks: [] }) : { tasks: [] };
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-outline-variant/40 bg-surface/80 px-margin-mobile backdrop-blur md:px-margin-desktop">
        <span className="flex items-center gap-sm font-headline text-headline text-primary">
          Opright HRM <span className="font-body text-footnote text-on-surface-variant">Employee Onboarding</span>
        </span>
        <Link href="/dashboard/employee" className="font-headline text-footnote text-primary hover:underline">Save & Exit</Link>
      </header>
      {me && tasks ? (
        <OnboardingWizard firstName={me.firstName} tasks={tasks.tasks} employee={me} />
      ) : (
        <p className="p-xl text-center text-on-surface-variant">Onboarding needs an employee profile linked to your login.</p>
      )}
    </div>
  );
}
