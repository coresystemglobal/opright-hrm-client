// Stitch screen "Approval Queue", backed by /api/v1/approvals.
import type { Metadata } from "next";
import Link from "next/link";
import { getSession, isHrRole, leaveQueuePath, serverApi, serverApiOr } from "@/lib/server/api";
import { fmtDate, fmtDay, fmtMoney, fullName, timeAgo, titleCase } from "@/lib/format";
import type { LeaveBalance, LeaveRequest, PayrollRun, Person } from "@/lib/types";
import { Avatar } from "@/components/ui/Avatar";
import { ActionButton } from "@/components/ui/ActionButton";
import { EmptyState, Page, PageHeader, ProgressBar, ghostButton } from "@/components/ui/kit";
import { ApprovalQueue, DecisionPanel } from "@/components/approvals/ApprovalQueue";

export const metadata: Metadata = { title: "Approvals" };

type Approvals = {
  counts: { leave: number; benefits: number; payroll: number; total: number };
  leave: LeaveRequest[];
  benefits: { id: string; coverageLevel: string; employeeCost: string; createdAt: string; employee: Person; plan: { name: string; category: string } }[];
  payroll: PayrollRun[];
};

export default async function ApprovalsPage({ searchParams }: PageProps<"/approvals">) {
  const { id } = await searchParams;
  const session = await getSession();
  const [pendingLeaves, runs] = await Promise.all([
    serverApiOr<LeaveRequest[]>(leaveQueuePath(session.user.role, "?status=PENDING"), []),
    serverApiOr<PayrollRun[]>("api/v1/payroll/runs", []),
  ]);
  const leave = Array.isArray(pendingLeaves) ? pendingLeaves : [];
  const payroll = (Array.isArray(runs) ? runs : []).filter((r) => r.status === "DRAFT");
  const data: Approvals = {
    counts: {
      leave: leave.length,
      benefits: 0,
      payroll: payroll.length,
      total: leave.length + payroll.length,
    },
    leave,
    benefits: [],
    payroll,
  };
  const hr = isHrRole(session.user.role);
  const selected = data.leave.find((r) => r.id === id) ?? data.leave[0];

  const [balances, calendar] = selected
    ? await Promise.all([
        serverApiOr<LeaveBalance[]>(`api/v1/leave/balances?employeeId=${selected.employee.id}&year=${new Date(selected.startDate).getUTCFullYear()}`, []),
        serverApiOr<{ leave: LeaveRequest[] }>(`api/v1/leave/calendar?from=${selected.startDate.slice(0, 10)}&to=${selected.endDate.slice(0, 10)}`, { leave: [] }),
      ])
    : [[], { leave: [] }];
  const balance = balances.find((b) => b.leaveType.id === selected?.leaveType.id);
  const conflicts = selected
    ? calendar.leave.filter((l) => l.id !== selected.id && l.employee.id !== selected.employee.id && l.employee.department?.name === selected.employee.department?.name)
    : [];

  return (
    <Page wide>
      <PageHeader title="Approvals" subtitle={data.counts.total ? `${data.counts.total} item${data.counts.total === 1 ? "" : "s"} waiting for your decision.` : "You're all caught up."} />

      {data.counts.leave > 0 && selected ? (
        <div className="mb-xl grid grid-cols-1 gap-lg lg:grid-cols-[22rem_1fr]">
          <ApprovalQueue requests={data.leave} selectedId={selected.id} />

          <div className="flex flex-col gap-lg">
            <section className="flex flex-col gap-md rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg card-shadow sm:flex-row sm:items-center">
              <Avatar src={selected.employee.avatarUrl} firstName={selected.employee.firstName} lastName={selected.employee.lastName} size={64} />
              <div className="flex-1">
                <Link href={`/people/${selected.employee.id}`} className="font-title-2 text-title-2 text-on-surface hover:text-primary">
                  {fullName(selected.employee)}
                </Link>
                <p className="font-body text-body text-on-surface-variant">{selected.employee.jobTitle}{selected.employee.department ? ` · ${selected.employee.department.name}` : ""}</p>
              </div>
              <div className="rounded-lg bg-surface-container-low px-md py-sm text-right">
                <p className="font-footnote text-[11px] uppercase tracking-wide text-on-surface-variant">Requested</p>
                <p className="font-headline text-footnote text-on-surface">{timeAgo(selected.createdAt)}</p>
              </div>
            </section>

            <div className="grid grid-cols-1 gap-lg xl:grid-cols-2">
              <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
                <h2 className="mb-md font-title-3 text-title-3 text-on-surface">Request Details</h2>
                <dl className="mb-md grid grid-cols-2 gap-md">
                  <div>
                    <dt className="font-footnote text-footnote text-on-surface-variant">Leave type</dt>
                    <dd className="flex items-center gap-xs font-headline text-headline text-on-surface">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: selected.leaveType.color ?? "var(--color-primary)" }} />
                      {selected.leaveType.name}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-footnote text-footnote text-on-surface-variant">Duration</dt>
                    <dd className="font-headline text-headline text-on-surface">{selected.days} working day{selected.days === 1 ? "" : "s"}</dd>
                  </div>
                </dl>
                <div className="flex items-center gap-md rounded-lg bg-surface-container-low p-sm">
                  <div className="flex-1">
                    <p className="font-footnote text-[11px] text-on-surface-variant">Start</p>
                    <p className="font-headline text-footnote text-on-surface">{fmtDay(selected.startDate)}</p>
                  </div>
                  <span className="material-symbols-outlined text-on-surface-variant">arrow_forward</span>
                  <div className="flex-1">
                    <p className="font-footnote text-[11px] text-on-surface-variant">End</p>
                    <p className="font-headline text-footnote text-on-surface">{fmtDay(selected.endDate)}</p>
                  </div>
                </div>
                {selected.reason && (
                  <blockquote className="mt-md border-l-2 border-outline-variant pl-sm font-body text-footnote italic text-on-surface-variant">“{selected.reason}”</blockquote>
                )}
                <div className="mt-lg">
                  <DecisionPanel requestId={selected.id} name={selected.employee.firstName} />
                </div>
              </section>

              <div className="flex flex-col gap-lg">
                {balance && (
                  <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
                    <h2 className="mb-xs font-title-3 text-title-3 text-on-surface">Leave Balance</h2>
                    <p className="mb-sm font-footnote text-footnote text-on-surface-variant">{balance.leaveType.name}, {balance.year}</p>
                    <div className="mb-sm flex items-end gap-sm">
                      <span className="font-display text-display text-on-surface">{balance.available + balance.pending}</span>
                      <span className="mb-1 font-body text-body text-on-surface-variant">/ {balance.entitled + balance.carriedOver} days before this request</span>
                    </div>
                    <ProgressBar value={((balance.used + selected.days) / (balance.entitled + balance.carriedOver || 1)) * 100} />
                    <p className="mt-xs font-footnote text-footnote text-on-surface-variant">
                      After approval: <strong className="text-on-surface">{Math.max(0, balance.available + balance.pending - selected.days)} days</strong> remaining
                    </p>
                  </section>
                )}
                <section className={`rounded-xl border p-md ${conflicts.length ? "border-tertiary-fixed-dim bg-tertiary-fixed/40" : "border-outline-variant/50 bg-surface-container-lowest"}`}>
                  <h2 className="mb-xs flex items-center gap-xs font-title-3 text-title-3 text-on-surface">
                    <span className={`material-symbols-outlined ${conflicts.length ? "text-tertiary" : "text-success"}`}>{conflicts.length ? "group_off" : "groups"}</span>
                    Team Conflict
                  </h2>
                  {conflicts.length ? (
                    <>
                      <p className="mb-sm font-body text-footnote text-on-surface">
                        {conflicts.length} other {selected.employee.department?.name ?? "team"} member{conflicts.length > 1 ? "s are" : " is"} off during this period.
                      </p>
                      <ul className="flex flex-col gap-xs">
                        {conflicts.map((c) => (
                          <li key={c.id} className="flex items-center gap-sm font-footnote text-footnote text-on-surface">
                            <Avatar src={c.employee.avatarUrl} firstName={c.employee.firstName} lastName={c.employee.lastName} size={24} />
                            {fullName(c.employee)} <span className="text-on-surface-variant">({fmtDate(c.startDate, { day: "numeric", month: "short" })} – {fmtDate(c.endDate, { day: "numeric", month: "short" })})</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <p className="font-body text-footnote text-on-surface-variant">No one else from this team is off during these dates.</p>
                  )}
                </section>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <section className="mb-xl rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow">
          <EmptyState icon="task_alt" title="No leave requests to review" body="New requests from your team will appear here." />
        </section>
      )}

      {hr && (data.benefits.length > 0 || data.payroll.length > 0) && (
        <div className="grid grid-cols-1 gap-lg lg:grid-cols-2">
          {data.benefits.length > 0 && (
            <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow">
              <h2 className="border-b border-outline-variant/40 px-md py-sm font-title-3 text-title-3 text-on-surface">Benefit Enrollments</h2>
              <ul className="divide-y divide-outline-variant/40">
                {data.benefits.map((b) => (
                  <li key={b.id} className="flex flex-wrap items-center gap-md px-md py-sm">
                    <Avatar src={b.employee.avatarUrl} firstName={b.employee.firstName} lastName={b.employee.lastName} size={32} />
                    <div className="min-w-0 flex-1">
                      <p className="font-headline text-footnote text-on-surface">{fullName(b.employee)}</p>
                      <p className="font-footnote text-[12px] text-on-surface-variant">{b.plan.name} · {titleCase(b.coverageLevel)}</p>
                    </div>
                    <ActionButton path={`api/v1/benefits/enrollments/${b.id}/terminate`} success="Enrollment declined" className={`${ghostButton} text-error`}>Decline</ActionButton>
                    <ActionButton path={`api/v1/benefits/enrollments/${b.id}/approve`} success="Enrollment confirmed" className="rounded-lg bg-primary-container px-md py-1.5 font-headline text-footnote text-on-primary-container">Confirm</ActionButton>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {data.payroll.length > 0 && (
            <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow">
              <h2 className="border-b border-outline-variant/40 px-md py-sm font-title-3 text-title-3 text-on-surface">Payroll Runs</h2>
              <ul className="divide-y divide-outline-variant/40">
                {data.payroll.map((r) => (
                  <li key={r.id} className="flex items-center gap-md px-md py-sm">
                    <span className="material-symbols-outlined text-primary">payments</span>
                    <div className="flex-1">
                      <p className="font-headline text-footnote text-on-surface">{fmtDate(r.periodStart, { month: "long", year: "numeric" })}</p>
                      <p className="font-footnote text-[12px] text-on-surface-variant">{r.employeeCount} employees · {fmtMoney(r.totalNet, r.currency)} net</p>
                    </div>
                    <Link href={`/payroll?run=${r.id}`} className="rounded-lg bg-primary-container px-md py-1.5 font-headline text-footnote text-on-primary-container">Review</Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </Page>
  );
}
