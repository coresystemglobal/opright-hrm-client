// Stitch screen "Manager Dashboard", backed by /dashboard/team + /approvals.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession, isManagerRole, leaveQueuePath, serverApiOr } from "@/lib/server/api";
import { fmtRange, fullName } from "@/lib/format";
import type { LeaveRequest, Person, TeamAttendance } from "@/lib/types";
import { Avatar } from "@/components/ui/Avatar";
import { ActionButton } from "@/components/ui/ActionButton";
import { EmptyState, Page, PageHeader, StatusChip, ghostButton } from "@/components/ui/kit";

export const metadata: Metadata = { title: "Manager dashboard" };

type Team = {
  teamSize: number;
  members: (Person & { status: string })[];
  today: { present: number; late: number; onLeave: number; notClockedIn: number };
  whoIsOut: (LeaveRequest & { leaveType: { name: string } })[];
  awayToday: string[];
  pendingApprovals: number;
  reviews: { total: number; submitted: number };
};
type Approvals = { leave: LeaveRequest[]; counts: { total: number } };

export default async function ManagerDashboardPage() {
  const session = await getSession();
  if (!isManagerRole(session.user.role)) redirect("/dashboard/employee");

  const today = new Date();
  const day = today.toISOString().slice(0, 10);
  const fortnight = new Date(today.getTime() + 14 * 864e5).toISOString().slice(0, 10);

  // "My team" is the manager's own direct reports, with today's attendance state for each; time off over the next two
  // weeks comes from the leave calendar, narrowed to those people.
  const [attendance, pendingLeaves, calendar, teamReviews] = await Promise.all([
    serverApiOr<TeamAttendance | null>(`api/v1/attendance/team?date=${day}`, null),
    serverApiOr<LeaveRequest[]>(leaveQueuePath(session.user.role, "?status=PENDING"), []),
    serverApiOr<{ leave: (LeaveRequest & { leaveType: { name: string } })[] }>(`api/v1/leave/calendar?from=${day}&to=${fortnight}`, { leave: [] }),
    serverApiOr<{ status: string }[]>("api/v1/performance/reviews/team", []),
  ]);

  const leaveList = Array.isArray(pendingLeaves) ? pendingLeaves : [];
  const reviewsList = Array.isArray(teamReviews) ? teamReviews : [];
  const people = attendance?.employees ?? [];
  const members = people.map((e) => ({ id: e.id, firstName: e.firstName, lastName: e.lastName, avatarUrl: e.avatarUrl, jobTitle: e.jobTitle, status: "ACTIVE" }));
  const ids = new Set(people.map((e) => e.id));
  const summary = attendance?.summary ?? { total: 0, present: 0, late: 0, onLeave: 0, absent: 0 };

  const team: Team = {
    teamSize: summary.total,
    members,
    today: { present: summary.present, late: summary.late, onLeave: summary.onLeave, notClockedIn: summary.absent },
    whoIsOut: (calendar?.leave ?? []).filter((l) => l.status === "APPROVED" && ids.has(l.employee.id)),
    awayToday: people.filter((e) => e.state === "ON_LEAVE").map((e) => e.id),
    pendingApprovals: leaveList.length,
    reviews: {
      total: reviewsList.length,
      // Anything past PENDING has been filed (submitted, or acknowledged by the person it is about).
      submitted: reviewsList.filter((r) => r.status !== "PENDING").length,
    },
  };

  const approvals: Approvals = {
    leave: leaveList,
    counts: { total: leaveList.length },
  };
  const reviewPct = team.reviews.total ? Math.round((team.reviews.submitted / team.reviews.total) * 100) : null;
  const bars = [
    { label: "Present", value: team.today.present, tone: "bg-success" },
    { label: "Late", value: team.today.late, tone: "bg-warning" },
    { label: "On leave", value: team.today.onLeave, tone: "bg-primary-container" },
    { label: "Not clocked in", value: team.today.notClockedIn, tone: "bg-outline-variant" },
  ];

  return (
    <Page>
      <PageHeader title="My Team" subtitle="Your direct reports at a glance." />

      <div className="mb-gutter grid grid-cols-1 gap-gutter md:grid-cols-3">
        {[
          { icon: "groups", label: "Team Size", value: team.teamSize, tint: "text-primary" },
          { icon: "event_busy", label: "On Leave Today", value: team.today.onLeave, tint: "text-error" },
          { icon: "insights", label: "Reviews Submitted", value: reviewPct === null ? "—" : `${reviewPct}%`, tint: "text-success" },
        ].map((s) => (
          <div key={s.label} className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
            <div className="mb-sm flex items-center gap-sm">
              <span className={`material-symbols-outlined ${s.tint}`}>{s.icon}</span>
              <span className="font-headline text-footnote text-on-surface-variant">{s.label}</span>
            </div>
            <p className="font-display text-display text-on-surface">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="mb-gutter grid grid-cols-1 gap-gutter lg:grid-cols-3">
        {/* Pending approvals */}
        <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow lg:col-span-2">
          <header className="flex items-center justify-between border-b border-outline-variant/40 px-md py-sm">
            <h2 className="font-title-3 text-title-3 text-on-surface">Pending Approvals</h2>
            <Link href="/approvals" className="font-footnote text-footnote text-primary hover:underline">View all</Link>
          </header>
          {approvals.leave.length ? (
            <ul className="divide-y divide-outline-variant/40">
              {approvals.leave.slice(0, 5).map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-md px-md py-sm">
                  <Avatar src={r.employee.avatarUrl} firstName={r.employee.firstName} lastName={r.employee.lastName} size={36} />
                  <div className="min-w-0 flex-1">
                    <p className="font-headline text-headline text-on-surface">{fullName(r.employee)}</p>
                    <p className="font-footnote text-footnote text-on-surface-variant">
                      {r.leaveType.name} · {fmtRange(r.startDate, r.endDate)} · {r.days} day{r.days === 1 ? "" : "s"}
                    </p>
                  </div>
                  <div className="flex gap-xs">
                    <ActionButton path={`api/v1/leave/requests/${r.id}/reject`} method="PATCH" body={{ rejectionReason: "Declined by manager." }} className={`${ghostButton} text-error`} success="Request declined">
                      Decline
                    </ActionButton>
                    <ActionButton path={`api/v1/leave/requests/${r.id}/approve`} method="PATCH" className="rounded-lg bg-primary-container px-md py-1.5 font-headline text-footnote text-on-primary-container hover:opacity-90" success="Leave approved">
                      Approve
                    </ActionButton>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon="task_alt" title="Nothing to approve" body="New requests from your team will appear here." />
          )}
        </section>

        {/* Today's attendance */}
        <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
          <div className="mb-md flex items-center justify-between">
            <h2 className="font-title-3 text-title-3 text-on-surface">Today</h2>
            <Link href="/time/team" className="font-footnote text-footnote text-primary hover:underline">Details</Link>
          </div>
          <ul className="flex flex-col gap-md">
            {bars.map((b) => (
              <li key={b.label}>
                <div className="mb-1 flex justify-between font-footnote text-footnote">
                  <span className="text-on-surface-variant">{b.label}</span>
                  <span className="font-semibold text-on-surface">{b.value}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-surface-container-high">
                  <div className={`h-full rounded-full ${b.tone}`} style={{ width: `${team.teamSize ? (b.value / team.teamSize) * 100 : 0}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Direct reports */}
      <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
        <h2 className="mb-md font-title-3 text-title-3 text-on-surface">Direct Reports</h2>
        {team.members.length ? (
          <div className="grid grid-cols-1 gap-md sm:grid-cols-2 lg:grid-cols-3">
            {team.members.map((m) => {
              const out = team.awayToday.includes(m.id) ? team.whoIsOut.find((o) => o.employee.id === m.id) : undefined;
              return (
                <Link key={m.id} href={`/people/${m.id}`} className="flex items-center gap-md rounded-lg p-sm transition-colors hover:bg-surface-container-low">
                  <Avatar src={m.avatarUrl} firstName={m.firstName} lastName={m.lastName} size={40} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-headline text-headline text-on-surface">{fullName(m)}</p>
                    <p className="truncate font-footnote text-footnote text-on-surface-variant">{m.jobTitle}</p>
                  </div>
                  <StatusChip status={out ? "ON_LEAVE" : m.status} label={out ? out.leaveType.name : undefined} />
                </Link>
              );
            })}
          </div>
        ) : (
          <EmptyState icon="group_off" title="No direct reports" body="People who report to you will appear here." />
        )}
      </section>
    </Page>
  );
}
