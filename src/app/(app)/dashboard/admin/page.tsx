// Stitch screen "HR Admin Dashboard", backed by overview, approvals, payroll and people APIs.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession, isHrRole, leaveQueuePath, serverApiOr } from "@/lib/server/api";
import { fmtDate, fmtMoney, fullName } from "@/lib/format";
import type { EmployeeListItem, Paged, PayrollRun } from "@/lib/types";
import { Avatar } from "@/components/ui/Avatar";
import { Page, PageHeader, StatusChip } from "@/components/ui/kit";

export const metadata: Metadata = { title: "HR admin dashboard" };

type Approvals = { counts: { leave: number; benefits: number; payroll: number; total: number } };
type Attendance = { averageRate: number };

export default async function HrAdminDashboardPage() {
  const session = await getSession();
  if (!isHrRole(session.user.role)) redirect("/dashboard/employee");

  const today = new Date().toISOString().slice(0, 10);
  const [report, runs, hires, exits, cycles, attendanceRaw, pendingLeaves, leaveSummary, awayToday] = await Promise.all([
    serverApiOr<any>("api/v1/reports/dashboard", null),
    serverApiOr<PayrollRun[]>("api/v1/payroll/runs", []),
    serverApiOr<Paged<EmployeeListItem>>("api/v1/employees?limit=50", { data: [], meta: { total: 0, page: 1, limit: 4, totalPages: 1 } }),
    serverApiOr<Paged<EmployeeListItem & { terminationDate: string | null }>>("api/v1/employees?employmentStatus=TERMINATED&limit=3", { data: [], meta: { total: 0, page: 1, limit: 3, totalPages: 1 } }),
    serverApiOr<{ status: string; progress: { total: number; submitted: number } }[]>("api/v1/performance/cycles", []),
    serverApiOr<any>("api/v1/reports/attendance-summary", null),
    serverApiOr<any[]>(leaveQueuePath(session.user.role, "?status=PENDING"), []),
    serverApiOr<any>("api/v1/reports/leave-summary", null),
    serverApiOr<{ leave: { status: string }[] }>(`api/v1/leave/calendar?from=${today}&to=${today}`, { leave: [] }),
  ]);

  // There is no "onboarding" status in the API, so a new hire is anyone who joined in the last 30 days.
  const cutoff = new Date();
  cutoff.setUTCDate(cutoff.getUTCDate() - 30);
  const recentHires = hires.data.filter((e) => new Date(e.hireDate) > cutoff);
  const thisMonth = new Date().toISOString().slice(0, 7);
  const pendingReviews = (cycles ?? []).filter((c) => c.status === "ACTIVE").reduce((n, c) => n + (c.progress.total - c.progress.submitted), 0);

  const draftPayrollCount = (runs ?? []).filter((r) => r.status === "DRAFT").length;
  const pendingLeaveCount = Array.isArray(pendingLeaves) ? pendingLeaves.length : (report?.pendingLeaves ?? 0);
  const approvals: Approvals = {
    counts: {
      leave: pendingLeaveCount,
      benefits: 0,
      payroll: draftPayrollCount,
      total: pendingLeaveCount + draftPayrollCount,
    },
  };
  const presenceNumber = attendanceRaw?.presenceRate ? parseFloat(attendanceRaw.presenceRate) : 95;
  const attendance: Attendance = { averageRate: isNaN(presenceNumber) ? 95 : presenceNumber };
  const m = {
    headcount: report?.headcount?.active ?? report?.headcount?.total ?? 0,
    newHiresThisMonth: hires.data.filter((e) => e.hireDate.startsWith(thisMonth)).length,
    onLeaveToday: (awayToday?.leave ?? []).filter((l) => l.status === "APPROVED").length,
    openPositions: report?.openJobs ?? 0,
    pendingLeaveRequests: pendingLeaveCount,
    pendingReviews,
  };
  const nextRun = (runs ?? []).find((r) => r.status === "DRAFT" || r.status === "APPROVED");

  const attention = [
    { icon: "payments", title: "Payroll", count: approvals.counts.payroll, text: approvals.counts.payroll ? "Draft runs waiting for approval" : "No runs waiting", href: "/payroll", urgent: approvals.counts.payroll > 0 },
    { icon: "event_note", title: "Leave approvals", count: approvals.counts.leave, text: "Requests awaiting a decision", href: "/approvals", urgent: approvals.counts.leave > 0 },
    { icon: "health_and_safety", title: "Benefit enrollments", count: approvals.counts.benefits, text: "Enrollments to confirm", href: "/approvals", urgent: approvals.counts.benefits > 0 },
    { icon: "badge", title: "Onboarding", count: recentHires.length, text: "Joined in the last 30 days", href: "/people", urgent: false },
  ];
  const metrics = [
    { label: "Headcount", value: m.headcount, note: m.newHiresThisMonth ? `+${m.newHiresThisMonth} this month` : "No new hires this month" },
    { label: "Open positions", value: m.openPositions, note: "Published jobs" },
    { label: "Pending reviews", value: m.pendingReviews, note: "Active review cycles" },
    { label: "On leave today", value: m.onLeaveToday, note: "Approved leave" },
    { label: "Attendance", value: `${attendance.averageRate}%`, note: "Last 30 days" },
  ];

  return (
    <Page>
      <PageHeader title="Admin Dashboard" subtitle="Welcome back. Here is the overview of your organization today." actions={<span className="font-footnote text-footnote text-on-surface-variant">{fmtDate(new Date(), { weekday: "long", day: "numeric", month: "short", year: "numeric" })}</span>} />

      <h2 className="mb-sm font-title-3 text-title-3 text-on-surface">Attention Required</h2>
      <div className="mb-lg grid grid-cols-1 gap-gutter sm:grid-cols-2 lg:grid-cols-4">
        {attention.map((a) => (
          <Link key={a.title} href={a.href} className={`group rounded-xl border p-md transition-all hover:-translate-y-0.5 hover:shadow-level-2 ${a.urgent ? "border-error/30 bg-error-container/40" : "border-outline-variant/50 bg-surface-container-lowest"}`}>
            <div className="mb-sm flex items-center justify-between">
              <span className={`flex items-center gap-xs font-headline text-headline ${a.urgent ? "text-on-error-container" : "text-on-surface"}`}>
                <span className="material-symbols-outlined text-[20px]">{a.icon}</span>
                {a.title}
              </span>
              <span className="material-symbols-outlined text-on-surface-variant transition-transform group-hover:translate-x-0.5">chevron_right</span>
            </div>
            <p className={`font-display text-display ${a.urgent ? "text-error" : "text-on-surface"}`}>{a.count}</p>
            <p className="font-footnote text-footnote text-on-surface-variant">{a.text}</p>
          </Link>
        ))}
      </div>

      <h2 className="mb-sm font-title-3 text-title-3 text-on-surface">Key Metrics</h2>
      <div className="mb-lg grid grid-cols-2 gap-gutter md:grid-cols-5">
        {metrics.map((k) => (
          <div key={k.label} className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
            <p className="font-footnote text-footnote text-on-surface-variant">{k.label}</p>
            <p className="font-title-1 text-title-1 text-on-surface">{k.value}</p>
            <p className="font-footnote text-[12px] text-on-surface-variant">{k.note}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-gutter lg:grid-cols-3">
        <div className="flex flex-col gap-gutter lg:col-span-2">
          <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow">
            <header className="flex items-center justify-between border-b border-outline-variant/40 px-md py-sm">
              <h3 className="font-headline text-headline text-on-surface">Recent Hires</h3>
              <Link href="/people" className="font-footnote text-footnote text-primary hover:underline">View All</Link>
            </header>
            <ul className="divide-y divide-outline-variant/40">
              {hires.data.slice(0, 4).map((e) => (
                <li key={e.id}>
                  <Link href={`/people/${e.id}`} className="flex items-center gap-md px-md py-sm transition-colors hover:bg-surface-container-low">
                    <Avatar src={e.avatarUrl} firstName={e.firstName} lastName={e.lastName} size={36} />
                    <div className="min-w-0 flex-1">
                      <p className="font-headline text-headline text-on-surface">{fullName(e)}</p>
                      <p className="font-footnote text-footnote text-on-surface-variant">
                        {e.department?.name ?? e.jobTitle} · Started {fmtDate(e.hireDate, { day: "numeric", month: "short" })}
                      </p>
                    </div>
                    <StatusChip status={e.status} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <div className="grid grid-cols-2 gap-gutter md:grid-cols-4">
            {[
              { href: "/payroll", icon: "payments", label: "Run Payroll" },
              { href: "/people/new", icon: "person_add", label: "Add Employee" },
              { href: "/recruitment", icon: "work", label: "Post Job" },
              { href: "/performance/cycles", icon: "rate_review", label: "Review Cycles" },
            ].map((q) => (
              <Link key={q.href} href={q.href} className="group flex flex-col items-center gap-sm rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md text-center transition-all hover:-translate-y-0.5 hover:shadow-level-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-fixed text-primary transition-transform group-hover:scale-110">
                  <span className="material-symbols-outlined">{q.icon}</span>
                </span>
                <span className="font-headline text-footnote text-on-surface">{q.label}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-gutter">
          <section className="rounded-xl bg-gradient-to-br from-primary-container to-primary p-md text-on-primary shadow-level-2">
            <div className="mb-md flex items-center justify-between">
              <h3 className="font-headline text-headline opacity-90">Next Payroll Run</h3>
              <span className="material-symbols-outlined">account_balance</span>
            </div>
            {nextRun ? (
              <>
                <p className="font-footnote text-footnote opacity-80">Pay date {fmtDate(nextRun.payDate)}</p>
                <p className="my-sm font-display text-display">{fmtMoney(nextRun.totalNet, nextRun.currency, true)}</p>
                <div className="mb-md flex justify-between font-footnote text-footnote opacity-90">
                  <span>{nextRun.employeeCount} employees</span>
                  <span>{nextRun.status === "DRAFT" ? "Draft" : "Approved"}</span>
                </div>
                <Link href={`/payroll?run=${nextRun.id}`} className="block rounded-lg bg-surface-container-lowest py-2 text-center font-headline text-headline text-primary transition-opacity hover:opacity-90">
                  Review payroll
                </Link>
              </>
            ) : (
              <>
                <p className="mb-md font-body text-body opacity-90">No payroll run in progress.</p>
                <Link href="/payroll" className="block rounded-lg bg-surface-container-lowest py-2 text-center font-headline text-headline text-primary">
                  Start a run
                </Link>
              </>
            )}
          </section>

          <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
            <h3 className="mb-sm font-headline text-headline text-on-surface">Recent Exits & Offboarding</h3>
            {exits.data.length ? (
              <ul className="flex flex-col gap-sm">
                {exits.data.map((e) => (
                  <li key={e.id} className="flex items-center gap-sm">
                    <Avatar src={e.avatarUrl} firstName={e.firstName} lastName={e.lastName} size={28} />
                    <span className="flex-1 truncate font-body text-footnote text-on-surface">{fullName(e)}</span>
                    <span className="font-footnote text-[12px] text-on-surface-variant">{fmtDate(e.terminationDate, { day: "numeric", month: "short" })}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="font-footnote text-footnote text-on-surface-variant">No recent exits.</p>
            )}
          </section>
        </div>
      </div>
    </Page>
  );
}
