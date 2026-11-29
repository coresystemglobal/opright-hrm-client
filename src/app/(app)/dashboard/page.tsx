// Stitch screen "Dashboard", backed by reports, leave, and audit-logs APIs.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession, isHrRole, leaveQueuePath, serverApiOr } from "@/lib/server/api";
import { describeActivity } from "@/lib/activity";
import { fmtDate, fmtRange, fullName, greeting, timeAgo } from "@/lib/format";
import type { AuditEntry, EmployeeListItem, LeaveRequest, Paged, Person } from "@/lib/types";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState, Page, Stat, primaryButton, secondaryButton } from "@/components/ui/kit";

export const metadata: Metadata = { title: "Dashboard" };

type Overview = {
  metrics: { headcount: number; newHiresThisMonth: number; onLeaveToday: number; openPositions: number; pendingLeaveRequests: number; pendingReviews: number; departments: number };
  upcomingLeave: (LeaveRequest & { leaveType: { name: string; color: string | null } })[];
  recentActivity: AuditEntry[];
  birthdays: (Person & { birthday: string })[];
};

export default async function DashboardPage() {
  const session = await getSession();
  if (!isHrRole(session.user.role)) redirect("/dashboard/employee");

  const [report, leaveRequests, auditLogs, employees, attendanceSummary, leaveSummary] = await Promise.all([
    serverApiOr<any>("api/v1/reports/dashboard", null),
    serverApiOr<any[]>(leaveQueuePath(session.user.role), []),
    serverApiOr<{ logs: AuditEntry[] } | AuditEntry[]>("api/v1/settings/audit-logs?limit=10", []),
    serverApiOr<Paged<EmployeeListItem>>("api/v1/employees?limit=20", { data: [], meta: { total: 0, page: 1, limit: 20, totalPages: 1 } }),
    serverApiOr<any>("api/v1/reports/attendance-summary", null),
    serverApiOr<any>("api/v1/reports/leave-summary", null),
  ]);

  const logsList = Array.isArray(auditLogs) ? auditLogs : (auditLogs?.logs ?? []);
  const teamLeaves = Array.isArray(leaveRequests) ? leaveRequests : [];
  const upcomingLeave = teamLeaves.filter((l: any) => l.status === "APPROVED");
  const pendingLeavesCount = teamLeaves.filter((l: any) => l.status === "PENDING").length;

  const data: Overview = {
    metrics: {
      headcount: report?.headcount?.active ?? report?.headcount?.total ?? employees.meta.total,
      newHiresThisMonth: 0,
      onLeaveToday: upcomingLeave.length,
      openPositions: report?.openJobs ?? 0,
      pendingLeaveRequests: pendingLeavesCount || (report?.pendingLeaves ?? 0),
      pendingReviews: 0,
      departments: 1,
    },
    upcomingLeave,
    recentActivity: logsList,
    birthdays: [],
  };

  const { metrics } = data;
  const name = session.employee?.firstName ?? session.user.firstName ?? "there";

  return (
    <Page>
      {/* Welcome Area & Quick Actions */}
      <div className="mb-lg flex flex-col items-start justify-between gap-md md:flex-row md:items-end">
        <div>
          <h1 className="font-display-mobile text-display-mobile text-on-surface md:font-display md:text-display">
            {greeting()}, {name}
          </h1>
          <p className="mt-xs font-body text-body text-on-surface-variant">Here&apos;s what&apos;s happening across your organization today.</p>
        </div>
        <div className="flex flex-wrap gap-sm">
          <Link href="/time/clock" className={primaryButton}>
            <span className="material-symbols-outlined fill">schedule</span>
            Clock In
          </Link>
          <Link href="/leave/request" className={secondaryButton}>
            <span className="material-symbols-outlined">edit_calendar</span>
            Request Leave
          </Link>
          <Link href="/people/new" className={secondaryButton}>
            <span className="material-symbols-outlined">person_add</span>
            Add Employee
          </Link>
        </div>
      </div>

      {/* Key metrics */}
      <div className="mb-gutter grid grid-cols-1 gap-gutter sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Total employees" value={metrics.headcount} icon="groups" tone="secondary" hint={metrics.newHiresThisMonth ? <span className="text-success">↑ {metrics.newHiresThisMonth} this month</span> : undefined} />
        <Stat label="Leave today" value={metrics.onLeaveToday} icon="event_busy" tone="error" hint={`Across ${metrics.departments} departments`} />
        <Stat label="Open positions" value={metrics.openPositions} icon="work" tone="tertiary" hint={<Link href="/recruitment/pipeline" className="text-primary hover:underline">View candidates</Link>} />
        <Stat
          label="Pending approvals"
          value={metrics.pendingLeaveRequests}
          icon="pending_actions"
          hint={metrics.pendingLeaveRequests ? <Link href="/approvals" className="text-error hover:underline">Requires attention</Link> : "All clear"}
        />
      </div>

      <div className="grid grid-cols-1 gap-gutter lg:grid-cols-2">
        {/* Activity Feed */}
        <section className="overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow">
          <header className="flex items-center justify-between border-b border-outline-variant/40 px-md py-sm">
            <h2 className="font-title-3 text-title-3 text-on-surface">Activity Feed</h2>
            <Link href="/settings/audit-logs" className="font-footnote text-footnote text-primary hover:underline">View All</Link>
          </header>
          {data.recentActivity.length ? (
            <ul className="divide-y divide-outline-variant/40">
              {data.recentActivity.map((a) => {
                const d = describeActivity(a.action);
                return (
                  <li key={a.id} className="flex gap-md px-md py-sm transition-colors hover:bg-surface-container-low">
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${d.tint}`}>
                      <span className="material-symbols-outlined text-[20px]">{d.icon}</span>
                    </span>
                    <div className="min-w-0">
                      <p className="font-body text-body text-on-surface">
                        <strong className="font-headline">{a.actor ? fullName(a.actor) : "An integration"}</strong> {d.text}.
                      </p>
                      <p className="font-footnote text-footnote text-on-surface-variant">{timeAgo(a.createdAt)}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState icon="history" title="No activity yet" body="Approvals, new hires and payroll runs will show up here." />
          )}
        </section>

        <div className="flex flex-col gap-gutter">
          {/* Upcoming time off */}
          <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
            <div className="mb-md flex items-center justify-between">
              <h2 className="font-title-3 text-title-3 text-on-surface">Upcoming Time Off</h2>
              <Link href="/leave/calendar" className="font-footnote text-footnote text-primary hover:underline">Calendar</Link>
            </div>
            {data.upcomingLeave.length ? (
              <ul className="flex flex-col gap-sm">
                {data.upcomingLeave.map((l) => (
                  <li key={l.id} className="flex items-center gap-md rounded-lg border-l-4 bg-surface-container-low p-sm" style={{ borderColor: l.leaveType.color ?? "var(--color-primary)" }}>
                    <div className="w-12 text-center">
                      <p className="font-footnote text-footnote uppercase text-on-surface-variant">{fmtDate(l.startDate, { month: "short" })}</p>
                      <p className="font-title-3 text-title-3 text-on-surface">{fmtDate(l.startDate, { day: "numeric" })}</p>
                    </div>
                    <Avatar src={l.employee.avatarUrl} firstName={l.employee.firstName} lastName={l.employee.lastName} size={32} />
                    <div className="min-w-0">
                      <p className="truncate font-headline text-headline text-on-surface">{fullName(l.employee)}</p>
                      <p className="font-footnote text-footnote text-on-surface-variant">
                        {l.leaveType.name} · {fmtRange(l.startDate, l.endDate)}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="font-body text-body text-on-surface-variant">No approved leave in the next two weeks.</p>
            )}
          </section>

          {/* Celebrations */}
          <section className="glass-card rounded-xl border border-outline-variant/50 p-md card-shadow">
            <div className="mb-sm flex items-center gap-sm">
              <span className="material-symbols-outlined text-tertiary">cake</span>
              <h2 className="font-title-3 text-title-3 text-on-surface">Celebrations</h2>
            </div>
            {data.birthdays.length ? (
              <>
                <div className="mb-sm flex -space-x-2">
                  {data.birthdays.slice(0, 5).map((b) => (
                    <Avatar key={b.id} src={b.avatarUrl} firstName={b.firstName} lastName={b.lastName} size={36} className="ring-2 ring-surface-container-lowest" />
                  ))}
                </div>
                <p className="font-body text-body text-on-surface">
                  {data.birthdays.slice(0, 2).map((b) => <strong key={b.id}>{b.firstName}</strong>).reduce<React.ReactNode[]>((acc, el, i) => (i ? [...acc, ", ", el] : [el]), [])}
                  {data.birthdays.length > 2 ? ` and ${data.birthdays.length - 2} other${data.birthdays.length > 3 ? "s" : ""}` : ""} {data.birthdays.length === 1 ? "has a birthday" : "have birthdays"} this week!
                </p>
              </>
            ) : (
              <p className="font-body text-body text-on-surface-variant">No birthdays this week. Add dates of birth to employee profiles to see them here.</p>
            )}
          </section>
        </div>
      </div>
    </Page>
  );
}
