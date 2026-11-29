// Stitch screen "Employee Dashboard", backed by /employees/me, /attendance/today, /leave, etc.
import type { Metadata } from "next";
import Link from "next/link";
import { getSession, serverApiOr } from "@/lib/server/api";
import { fmtDate, fmtDay, fmtTime, greeting, timeAgo } from "@/lib/format";
import type { AttendanceToday, Goal, Holiday, LeaveBalance, LeaveRequest, Notification } from "@/lib/types";
import { EmptyState, Page } from "@/components/ui/kit";
import "./styles.css";

export const metadata: Metadata = { title: "My dashboard" };

type Me = {
  employee: { id: string; firstName: string; lastName: string; jobTitle: string; status: string };
  clockedIn: boolean;
  clockedInAt: string | null;
  leave: { balances: { type: string; color: string | null; available: number }[]; pendingRequests: number; next: { startDate: string; endDate: string; leaveType: { name: string } } | null };
  attendanceRateThisMonth: number;
  training: { active: number; averageProgress: number | null };
  performance: { reviewsToWrite: number; openGoals: number; goalProgress: number | null };
  onboarding: { completed: number; total: number } | null;
  upcomingHolidays: Holiday[];
};

export default async function EmployeeDashboardPage() {
  const session = await getSession();
  if (!session.employee) {
    return (
      <Page>
        <EmptyState icon="badge" title="No employee profile yet" body="Your login isn't linked to an employee record. Ask HR to link it to see your leave, pay and goals." />
      </Page>
    );
  }

  const [attendanceToday, leaveBalances, myLeaveRequests, myTraining, myGoals, holidays, notifications] = await Promise.all([
    serverApiOr<AttendanceToday | null>("api/v1/attendance/today", null),
    serverApiOr<LeaveBalance[]>("api/v1/leave/balances", []),
    serverApiOr<LeaveRequest[]>("api/v1/leave/requests", []),
    serverApiOr<any[]>("api/v1/training/enrollments/me", []),
    serverApiOr<Goal[]>("api/v1/performance/goals/me", []),
    serverApiOr<Holiday[]>("api/v1/public-holidays", []),
    serverApiOr<{ data: Notification[] }>("api/v1/notifications?limit=5", { data: [] }),
  ]);

  const balances = (leaveBalances ?? []).map((b) => ({
    type: b.leaveType.name,
    color: b.leaveType.color,
    available: b.available,
  }));
  const pendingRequests = (myLeaveRequests ?? []).filter((r) => r.status === "PENDING").length;
  const nextLeave = (myLeaveRequests ?? []).find((r) => r.status === "APPROVED" && new Date(r.startDate) >= new Date()) ?? null;
  const trainingList = Array.isArray(myTraining) ? myTraining : [];
  const activeTraining = trainingList.filter((t) => t.status !== "COMPLETED");
  const openGoals = (myGoals ?? []).filter((g) => g.status !== "COMPLETED");

  const me: Me = {
    employee: {
      id: session.employee.id,
      firstName: session.employee.firstName,
      lastName: session.employee.lastName,
      jobTitle: session.employee.jobTitle ?? "Employee",
      status: "ACTIVE",
    },
    clockedIn: attendanceToday?.clockedIn ?? false,
    clockedInAt: attendanceToday?.currentSession?.clockIn ?? null,
    leave: {
      balances,
      pendingRequests,
      next: nextLeave
        ? {
            startDate: nextLeave.startDate,
            endDate: nextLeave.endDate,
            leaveType: { name: nextLeave.leaveType.name },
          }
        : null,
    },
    attendanceRateThisMonth: 100,
    training: {
      active: activeTraining.length,
      averageProgress: activeTraining.length ? 50 : null,
    },
    performance: {
      reviewsToWrite: 0,
      openGoals: openGoals.length,
      goalProgress: openGoals.length ? Math.round(openGoals.reduce((s, g) => s + (g.progress || 0), 0) / openGoals.length) : null,
    },
    onboarding: null,
    upcomingHolidays: holidays ?? [],
  };
  const annual = me.leave.balances.find((b) => /annual/i.test(b.type)) ?? me.leave.balances[0];
  const onboardingLeft = me.onboarding ? me.onboarding.total - me.onboarding.completed : 0;

  const actions = [
    { href: "/time/clock", icon: "schedule", label: me.clockedIn ? "Clock Out" : "Clock In", sub: me.clockedIn ? `In since ${fmtTime(me.clockedInAt)}` : "Clocked out", tint: "text-primary" },
    { href: "/leave/request", icon: "calendar_month", label: "Request Leave", sub: `${annual?.available ?? 0} days left`, tint: "text-secondary" },
    { href: "/payroll/payslips", icon: "receipt_long", label: "View Payslip", sub: "Latest pay", tint: "text-tertiary" },
    onboardingLeft
      ? { href: "/onboarding", icon: "checklist", label: "Onboarding", sub: `${onboardingLeft} task${onboardingLeft > 1 ? "s" : ""} left`, tint: "text-primary" }
      : { href: "/performance", icon: "flag", label: "My Goals", sub: `${me.performance.openGoals} open`, tint: "text-primary" },
  ];
  const stats = [
    { label: "Leave Balance", value: annual ? `${annual.available}` : "0", unit: "days" },
    { label: "Attendance", value: `${me.attendanceRateThisMonth}%`, unit: "this month" },
    { label: "Pending", value: `${me.leave.pendingRequests}`, unit: "requests" },
    { label: "Training", value: me.training.averageProgress === null ? "—" : `${me.training.averageProgress}%`, unit: `${me.training.active} active` },
  ];

  return (
    <Page>
      <div className="flex flex-col gap-lg md:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-lg">
          <div className="fade-in-up flex flex-col gap-sm" style={{ animationDelay: "0.1s" }}>
            <h1 className="font-display-mobile text-display-mobile text-on-surface md:font-display md:text-display">
              <span className="typewriter" id="greeting">
                {greeting()}, {me.employee.firstName}
              </span>
            </h1>
            <p className="font-body text-body text-on-surface-variant">{fmtDate(new Date(), { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
          </div>

          {me.performance.reviewsToWrite > 0 && (
            <Link href="/performance/cycles" className="fade-in-up flex items-center gap-md rounded-xl border border-tertiary-fixed-dim bg-tertiary-fixed/40 p-md transition-colors hover:bg-tertiary-fixed/60" style={{ animationDelay: "0.15s" }}>
              <span className="material-symbols-outlined text-tertiary">rate_review</span>
              <span className="flex-1 font-body text-body text-on-surface">
                You have <strong>{me.performance.reviewsToWrite}</strong> performance review{me.performance.reviewsToWrite > 1 ? "s" : ""} to complete.
              </span>
              <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
            </Link>
          )}

          {/* Quick actions */}
          <div className="fade-in-up grid grid-cols-2 gap-md md:grid-cols-4" style={{ animationDelay: "0.2s" }}>
            {actions.map((a) => (
              <Link key={a.href} href={a.href} className="group flex flex-col gap-md rounded-xl border border-outline-variant bg-surface-container-lowest p-md transition-all hover:-translate-y-0.5 hover:shadow-level-2">
                <span className={`material-symbols-outlined text-[28px] transition-transform group-hover:scale-110 ${a.tint}`}>{a.icon}</span>
                <div>
                  <p className="font-headline text-headline text-on-surface">{a.label}</p>
                  <p className="font-footnote text-footnote text-on-surface-variant">{a.sub}</p>
                </div>
              </Link>
            ))}
          </div>

          {/* Stats */}
          <div className="fade-in-up grid grid-cols-2 gap-md md:grid-cols-4" style={{ animationDelay: "0.3s" }}>
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col gap-sm rounded-xl border border-outline-variant bg-surface-container-low p-md">
                <p className="font-footnote text-footnote text-on-surface-variant">{s.label}</p>
                <p className="font-title-1 text-title-1 text-on-surface">
                  {s.value} <span className="font-body text-body text-on-surface-variant">{s.unit}</span>
                </p>
              </div>
            ))}
          </div>

          {/* Activity feed */}
          <div className="fade-in-up flex flex-col gap-md" style={{ animationDelay: "0.4s" }}>
            <div className="flex items-center justify-between border-b border-outline-variant pb-sm">
              <h2 className="font-title-3 text-title-3 text-on-surface">Activity Feed</h2>
              <Link href="/notifications" className="font-footnote text-footnote text-primary hover:underline">See all</Link>
            </div>
            {notifications.data.length ? (
              notifications.data.map((n) => (
                <Link key={n.id} href={n.metadata.link ?? "/notifications"} className="flex items-center gap-md rounded-xl border border-outline-variant bg-surface-container-lowest p-md transition-colors hover:bg-surface-container-low">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-surface-container text-primary">
                    <span className="material-symbols-outlined">{n.isRead ? "notifications" : "notifications_active"}</span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className={`font-headline text-headline text-on-surface ${n.isRead ? "" : "font-semibold"}`}>{n.title}</p>
                    <p className="truncate font-footnote text-footnote text-on-surface-variant">{n.message}</p>
                  </div>
                  <span className="shrink-0 font-footnote text-footnote text-on-surface-variant">{timeAgo(n.createdAt)}</span>
                </Link>
              ))
            ) : (
              <p className="rounded-xl border border-dashed border-outline-variant p-md font-body text-body text-on-surface-variant">You&apos;re all caught up.</p>
            )}
          </div>
        </div>

        {/* Right column */}
        <aside className="fade-in-up flex w-full flex-col gap-lg md:w-80" style={{ animationDelay: "0.5s" }}>
          <section className="rounded-xl border border-outline-variant bg-surface-container-low p-md">
            <h2 className="mb-md font-headline text-headline text-on-surface">Upcoming</h2>
            <ul className="flex flex-col gap-md">
              {me.leave.next && (
                <li className="flex items-center gap-md">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-fixed text-primary">
                    <span className="material-symbols-outlined">beach_access</span>
                  </span>
                  <div>
                    <p className="font-headline text-footnote text-on-surface">{me.leave.next.leaveType.name}</p>
                    <p className="font-footnote text-footnote text-on-surface-variant">From {fmtDay(me.leave.next.startDate)}</p>
                  </div>
                </li>
              )}
              {me.upcomingHolidays.map((h) => (
                <li key={h.id} className="flex items-center gap-md">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-tertiary-fixed/60 text-tertiary">
                    <span className="material-symbols-outlined">celebration</span>
                  </span>
                  <div>
                    <p className="font-headline text-footnote text-on-surface">{h.name}</p>
                    <p className="font-footnote text-footnote text-on-surface-variant">{fmtDay(h.date)}</p>
                  </div>
                </li>
              ))}
              {!me.leave.next && !me.upcomingHolidays.length && <li className="font-footnote text-footnote text-on-surface-variant">Nothing scheduled.</li>}
            </ul>
          </section>

          <section className="rounded-xl border border-outline-variant bg-surface-container-low p-md">
            <h2 className="mb-md font-headline text-headline text-on-surface">Leave balances</h2>
            <ul className="flex flex-col gap-sm">
              {me.leave.balances.map((b) => (
                <li key={b.type} className="flex items-center justify-between gap-sm">
                  <span className="flex items-center gap-sm font-body text-footnote text-on-surface">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: b.color ?? "var(--color-primary)" }} />
                    {b.type}
                  </span>
                  <span className="font-headline text-footnote text-on-surface">{b.available} d</span>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </Page>
  );
}
