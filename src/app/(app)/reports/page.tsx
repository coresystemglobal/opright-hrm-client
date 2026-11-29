// Stitch screen "Reports Hub".
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession, isHrRole, serverApi } from "@/lib/server/api";
import { Page, PageHeader } from "@/components/ui/kit";

export const metadata: Metadata = { title: "Reports" };

const REPORTS = [
  { href: "/reports/headcount", icon: "groups", title: "Headcount & Demographics", body: "Workforce size, department breakdown, employment types, hires, exits and turnover.", tint: "bg-primary-fixed text-primary" },
  { href: "/reports/attendance", icon: "schedule", title: "Attendance & Time", body: "Daily attendance rate and late arrivals over the last 30 days.", tint: "bg-secondary-container/30 text-secondary" },
  { href: "/reports/leave", icon: "flight_takeoff", title: "Leave & Absence", body: "Days taken by leave type, department and month.", tint: "bg-tertiary-fixed/60 text-tertiary" },
  { href: "/payroll/reports", icon: "payments", title: "Payroll & Compensation", body: "Gross, deductions and net pay by month and department.", tint: "bg-success/15 text-success" },
  { href: "/performance/cycles", icon: "trending_up", title: "Performance", body: "Review cycle completion and rating distribution.", tint: "bg-primary-fixed text-primary" },
  { href: "/recruitment/pipeline", icon: "person_search", title: "Recruitment", body: "Candidates by stage across open roles.", tint: "bg-error-container/50 text-error" },
];

export default async function ReportsHubPage() {
  const session = await getSession();
  if (!isHrRole(session.user.role)) redirect("/dashboard");
  const headcount = await serverApi<{ total: number; turnoverRate: number }>("api/v1/reports/headcount");
  return (
    <Page>
      <PageHeader title="Reports Hub" subtitle="Access analytics, metrics and insights across your organization." actions={<Link href="/dashboard/executive" className="inline-flex items-center gap-sm rounded-lg bg-primary-container px-md py-2 font-headline text-headline text-on-primary-container"><span className="material-symbols-outlined">insights</span>Executive overview</Link>} />
      <div className="mb-lg grid grid-cols-2 gap-gutter md:grid-cols-4">
        <div className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow"><p className="font-footnote text-footnote text-on-surface-variant">Headcount</p><p className="font-title-1 text-title-1 text-on-surface">{headcount.total}</p></div>
        <div className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow"><p className="font-footnote text-footnote text-on-surface-variant">Turnover (YTD)</p><p className="font-title-1 text-title-1 text-on-surface">{headcount.turnoverRate}%</p></div>
      </div>
      <h2 className="mb-sm font-title-3 text-title-3 text-on-surface">Report Categories</h2>
      <div className="grid grid-cols-1 gap-gutter sm:grid-cols-2 lg:grid-cols-3">
        {REPORTS.map((r) => (
          <Link key={r.href} href={r.href} className="group flex flex-col rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow hover:border-primary-container/50">
            <span className={`mb-md flex h-10 w-10 items-center justify-center rounded-lg transition-transform group-hover:scale-110 ${r.tint}`}><span className="material-symbols-outlined">{r.icon}</span></span>
            <h3 className="font-headline text-headline text-on-surface group-hover:text-primary">{r.title}</h3>
            <p className="font-body text-footnote text-on-surface-variant">{r.body}</p>
          </Link>
        ))}
      </div>
    </Page>
  );
}
