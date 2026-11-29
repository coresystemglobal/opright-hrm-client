// Stitch screen "Leave Management", backed by /api/v1/leave.
import type { Metadata } from "next";
import Link from "next/link";
import { serverApi, serverApiOr } from "@/lib/server/api";
import { fmtDate, fmtMonth } from "@/lib/format";
import type { Holiday, LeaveBalance, LeaveRequest } from "@/lib/types";
import { EmptyState, Page, PageHeader, ProgressBar, primaryButton } from "@/components/ui/kit";
import { LeaveTabs } from "@/components/leave/LeaveTabs";
import { LeaveRequestsTable } from "@/components/leave/LeaveRequestsTable";

export const metadata: Metadata = { title: "Leave" };

export default async function LeavePage() {
  const balances = await serverApiOr<LeaveBalance[] | null>("api/v1/leave/balances", null);
  const [requests, holidays] = await Promise.all([
    balances ? serverApi<LeaveRequest[]>("api/v1/leave/requests") : Promise.resolve([] as LeaveRequest[]),
    serverApi<Holiday[]>("api/v1/public-holidays"),
  ]);
  const today = new Date();
  const monthStart = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), 1));
  const lead = (monthStart.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 0)).getUTCDate();
  const leaveDays = new Set<string>();
  for (const r of requests.filter((r) => r.status === "APPROVED" || r.status === "PENDING")) {
    for (let d = new Date(r.startDate); d <= new Date(r.endDate); d = new Date(d.getTime() + 864e5)) leaveDays.add(d.toISOString().slice(0, 10));
  }
  const holidayDays = new Set(holidays.map((h) => h.date.slice(0, 10)));
  const upcoming = holidays.filter((h) => h.date.slice(0, 10) >= today.toISOString().slice(0, 10)).slice(0, 3);

  return (
    <Page>
      <PageHeader
        title="Leave Management"
        actions={
          <Link href="/leave/request" className={primaryButton}>
            <span className="material-symbols-outlined">add</span>
            Request Leave
          </Link>
        }
      />
      <LeaveTabs active="/leave" />
      {!balances ? (
        <EmptyState icon="badge" title="No employee profile" body="Leave needs an employee record linked to your login." />
      ) : (
        <div className="grid grid-cols-1 gap-lg lg:grid-cols-3">
          <div className="flex flex-col gap-lg lg:col-span-2">
            <div className="grid grid-cols-1 gap-md sm:grid-cols-3">
              {balances.filter((b) => b.leaveType.isPaid).slice(0, 3).map((b) => {
                const total = b.entitled + b.carriedOver;
                return (
                  <div key={b.leaveType.id} className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
                    <p className="mb-sm flex items-center gap-xs font-headline text-headline text-on-surface">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ background: b.leaveType.color ?? "var(--color-primary)" }} />
                      {b.leaveType.name}
                    </p>
                    <p className="font-title-1 text-title-1 text-on-surface">
                      {b.available} <span className="font-body text-body text-on-surface-variant">days</span>
                    </p>
                    <p className="mb-sm font-footnote text-footnote text-on-surface-variant">Available of {total} days</p>
                    <ProgressBar value={total ? ((total - b.available) / total) * 100 : 0} tone="bg-primary-container" />
                  </div>
                );
              })}
            </div>
            <section className="overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow">
              <header className="flex items-center justify-between border-b border-outline-variant/40 px-md py-sm">
                <h2 className="font-headline text-headline text-on-surface">Recent Leave History</h2>
                <Link href="/leave/my" className="font-footnote text-footnote text-primary hover:underline">View All</Link>
              </header>
              <LeaveRequestsTable requests={requests} limit={5} />
            </section>
          </div>

          <div className="flex flex-col gap-lg">
            <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
              <h2 className="mb-sm font-headline text-headline text-on-surface">{fmtMonth(today)}</h2>
              <div className="grid grid-cols-7 gap-1 text-center">
                {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
                  <span key={d} className="font-footnote text-[11px] text-on-surface-variant">{d}</span>
                ))}
                {Array.from({ length: lead }, (_, i) => <span key={`p${i}`} />)}
                {Array.from({ length: daysInMonth }, (_, i) => {
                  const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), i + 1)).toISOString().slice(0, 10);
                  const isToday = i + 1 === today.getUTCDate();
                  return (
                    <span
                      key={d}
                      className={`flex aspect-square items-center justify-center rounded-md font-footnote text-[12px] ${
                        leaveDays.has(d) ? "bg-primary-container text-on-primary-container" : holidayDays.has(d) ? "bg-tertiary-fixed text-on-tertiary-fixed" : isToday ? "ring-1 ring-primary text-primary" : "text-on-surface"
                      }`}
                    >
                      {i + 1}
                    </span>
                  );
                })}
              </div>
              <p className="mt-sm flex gap-md font-footnote text-[11px] text-on-surface-variant">
                <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-primary-container" />Your leave</span>
                <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-tertiary-fixed" />Holiday</span>
              </p>
            </section>
            <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
              <h2 className="mb-sm font-headline text-headline text-on-surface">Upcoming Holidays</h2>
              {upcoming.length ? (
                <ul className="flex flex-col gap-sm">
                  {upcoming.map((h) => (
                    <li key={h.id} className="flex items-center gap-md">
                      <span className="flex h-11 w-11 flex-col items-center justify-center rounded-lg bg-surface-container-high">
                        <span className="font-footnote text-[10px] uppercase text-on-surface-variant">{fmtDate(h.date, { month: "short" })}</span>
                        <span className="font-headline text-headline leading-none text-on-surface">{fmtDate(h.date, { day: "numeric" })}</span>
                      </span>
                      <span>
                        <span className="block font-headline text-footnote text-on-surface">{h.name}</span>
                        <span className="block font-footnote text-[12px] text-on-surface-variant">{fmtDate(h.date, { weekday: "long" })}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="font-footnote text-footnote text-on-surface-variant">No more holidays this year.</p>
              )}
            </section>
          </div>
        </div>
      )}
    </Page>
  );
}
