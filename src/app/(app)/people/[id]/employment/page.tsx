// Stitch screen "Employee Profile" employment view.
import type { Metadata } from "next";
import Link from "next/link";
import { loadProfile } from "@/lib/server/profile";
import { serverApiOr } from "@/lib/server/api";
import { fmtDate, fmtMoney, titleCase } from "@/lib/format";
import type { LeaveBalance } from "@/lib/types";
import { Card, Page, ProgressRing } from "@/components/ui/kit";
import { ProfileHeader } from "@/components/people/ProfileHeader";

export const metadata: Metadata = { title: "Employment details" };

type Onboarding = { tasks: { id: string; title: string; category: string; completedAt: string | null }[]; completed: number; total: number; progress: number };

function tenure(from: string) {
  const months = Math.max(0, Math.floor((Date.now() - new Date(from).getTime()) / (30.44 * 864e5)));
  return months >= 12 ? `${Math.floor(months / 12)}y ${months % 12}m` : `${months}m`;
}

export default async function EmploymentPage({ params }: PageProps<"/people/[id]/employment">) {
  const { id } = await params;
  const p = await loadProfile(id);
  const e = p.employee;
  const [balances, onboarding] = p.canSeePrivate
    ? await Promise.all([
        serverApiOr<LeaveBalance[]>(`api/v1/leave/balances?employeeId=${id}`, []),
        // Onboarding tasks endpoint not yet implemented in backend; fallback to null
        Promise.resolve<Onboarding | null>(null),
      ])
    : [[], null];
  const annual = balances.find((b) => b.leaveType.code === "ANNUAL");
  const annualTotal = annual ? annual.entitled + annual.carriedOver : 0;
  const perPeriod = e.baseSalary ? Number(e.baseSalary) / ({ WEEKLY: 52, BIWEEKLY: 26, MONTHLY: 12 }[e.payFrequency] ?? 12) : null;

  const details = [
    { label: "Employee ID", value: e.employeeNumber },
    { label: "Job title", value: e.jobTitle },
    { label: "Department", value: e.department?.name ?? "—" },
    { label: "Employment type", value: titleCase(e.employmentType) },
    { label: "Hire date", value: fmtDate(e.hireDate) },
    { label: "Work mode", value: e.workMode ? titleCase(e.workMode) : "—" },
    ...(e.terminationDate ? [{ label: "Last working day", value: fmtDate(e.terminationDate) }] : []),
  ];

  return (
    <Page>
      <ProfileHeader employee={e} tab="employment" canHr={p.canHr} isSelf={p.isSelf} departments={p.departments} jobTitles={p.jobTitles} managers={p.managers} />
      <div className="grid grid-cols-1 gap-gutter lg:grid-cols-3">
        <div className="flex flex-col gap-gutter">
          <Card title="Job details">
            <dl className="flex flex-col gap-sm p-md">
              {details.map((d) => (
                <div key={d.label} className="flex justify-between gap-md">
                  <dt className="font-footnote text-footnote text-on-surface-variant">{d.label}</dt>
                  <dd className="text-right font-body text-footnote text-on-surface">{d.value}</dd>
                </div>
              ))}
            </dl>
          </Card>
          <div className="grid grid-cols-2 divide-x divide-outline-variant/50 rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow">
            <div className="p-md text-center">
              <p className="font-footnote text-footnote text-on-surface-variant">Tenure</p>
              <p className="font-title-3 text-title-3 text-on-surface">{tenure(e.hireDate)}</p>
            </div>
            <div className="p-md text-center">
              <p className="font-footnote text-footnote text-on-surface-variant">Pay frequency</p>
              <p className="font-title-3 text-title-3 text-on-surface">{titleCase(e.payFrequency)}</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-gutter lg:col-span-2">
          {p.canSeePrivate ? (
            <>
              <Card title="Compensation" action={p.isSelf ? <Link href="/payroll/payslips" className="font-footnote text-footnote text-primary hover:underline">My payslips</Link> : undefined}>
                <div className="grid grid-cols-1 gap-md p-md sm:grid-cols-3">
                  <div>
                    <p className="font-footnote text-footnote text-on-surface-variant">Annual base salary</p>
                    <p className="font-title-2 text-title-2 text-on-surface">{e.baseSalary ? fmtMoney(e.baseSalary, e.salaryCurrency) : "Not set"}</p>
                  </div>
                  <div>
                    <p className="font-footnote text-footnote text-on-surface-variant">Per pay period</p>
                    <p className="font-title-2 text-title-2 text-on-surface">{perPeriod ? fmtMoney(perPeriod, e.salaryCurrency) : "—"}</p>
                  </div>
                  <div>
                    <p className="font-footnote text-footnote text-on-surface-variant">Bank account</p>
                    <p className="font-body text-body text-on-surface">
                      {e.bankDetails?.accountNumber ? `${e.bankDetails.bankName ?? "Bank"} •••• ${e.bankDetails.accountNumber.slice(-4)}` : "Not provided"}
                    </p>
                  </div>
                </div>
              </Card>

              <Card title="Annual Leave Balance" action={p.isSelf ? <Link href="/leave/request" className="font-footnote text-footnote text-primary hover:underline">Request time off</Link> : undefined}>
                <div className="flex flex-col gap-lg p-md sm:flex-row sm:items-center">
                  {annual ? (
                    <ProgressRing value={annualTotal ? (annual.available / annualTotal) * 100 : 0} size={96}>
                      <span className="font-title-2 text-title-2 text-on-surface">{annual.available}</span>
                      <span className="font-footnote text-[11px] text-on-surface-variant">days left</span>
                    </ProgressRing>
                  ) : null}
                  <ul className="grid flex-1 grid-cols-2 gap-sm">
                    {balances.map((b) => (
                      <li key={b.leaveType.id} className="flex items-center justify-between rounded-lg bg-surface-container-low px-sm py-xs">
                        <span className="flex items-center gap-xs font-body text-footnote text-on-surface">
                          <span className="h-2 w-2 rounded-full" style={{ background: b.leaveType.color ?? "var(--color-primary)" }} />
                          {b.leaveType.name}
                        </span>
                        <span className="font-headline text-footnote text-on-surface">{b.available}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>

              {onboarding && onboarding.total > 0 && (
                <Card title="Onboarding" action={<span className="font-footnote text-footnote text-on-surface-variant">{onboarding.completed}/{onboarding.total} done</span>}>
                  <ul className="divide-y divide-outline-variant/40">
                    {onboarding.tasks.map((t) => (
                      <li key={t.id} className="flex items-center gap-md px-md py-sm">
                        <span className={`material-symbols-outlined ${t.completedAt ? "fill text-success" : "text-outline"}`}>{t.completedAt ? "check_circle" : "radio_button_unchecked"}</span>
                        <span className={`flex-1 font-body text-body ${t.completedAt ? "text-on-surface-variant line-through" : "text-on-surface"}`}>{t.title}</span>
                        <span className="font-footnote text-[12px] text-on-surface-variant">{titleCase(t.category)}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              )}
            </>
          ) : (
            <Card>
              <div className="flex items-center gap-md p-lg">
                <span className="material-symbols-outlined text-outline">lock</span>
                <p className="font-body text-body text-on-surface-variant">Compensation and leave details are visible to HR, the employee and their manager only.</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </Page>
  );
}
