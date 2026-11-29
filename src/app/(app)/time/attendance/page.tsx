// Stitch screen "My Attendance History", backed by /api/v1/attendance/history.
import type { Metadata } from "next";
import Link from "next/link";
import { serverApi, serverApiOr } from "@/lib/server/api";
import { fmtDay, fmtMonth, fmtTime, fullName } from "@/lib/format";
import type { AttendanceHistory, EmployeeDetail } from "@/lib/types";
import { DownloadCsv } from "@/components/ui/DownloadCsv";
import { EmptyState, Page, StatusChip } from "@/components/ui/kit";

export const metadata: Metadata = { title: "Attendance history" };

const CELL: Record<string, string> = {
  PRESENT: "bg-success/20 text-on-surface",
  REMOTE: "bg-secondary-container/40 text-on-surface",
  LATE: "bg-warning/25 text-on-surface",
  HALF_DAY: "bg-warning/25 text-on-surface",
  ABSENT: "bg-error-container/60 text-on-error-container",
};

export default async function AttendanceHistoryPage({ searchParams }: PageProps<"/time/attendance">) {
  const sp = await searchParams;
  const employeeId = typeof sp.employee === "string" ? sp.employee : undefined;
  const now = new Date();
  const [y, m] = typeof sp.month === "string" && /^\d{4}-\d{2}$/.test(sp.month) ? sp.month.split("-").map(Number) : [now.getUTCFullYear(), now.getUTCMonth() + 1];
  const first = new Date(Date.UTC(y, m - 1, 1));
  const last = new Date(Date.UTC(y, m, 0));
  const to = last > now ? now : last;
  const qs = `from=${first.toISOString().slice(0, 10)}&to=${to.toISOString().slice(0, 10)}${employeeId ? `&employeeId=${employeeId}` : ""}`;

  const history = first > now ? null : await serverApiOr<AttendanceHistory | null>(`api/v1/attendance/history?${qs}`, null);
  const person = employeeId ? await serverApi<EmployeeDetail>(`api/v1/employees/${employeeId}`) : null;
  const monthLink = (offset: number) => {
    const d = new Date(Date.UTC(y, m - 1 + offset, 1));
    return `?month=${d.toISOString().slice(0, 7)}${employeeId ? `&employee=${employeeId}` : ""}`;
  };

  if (!history && first <= now) {
    return (
      <Page>
        <EmptyState icon="badge" title="No attendance record" body="Attendance needs an employee profile linked to your login." />
      </Page>
    );
  }

  const byDate = new Map<string, string>();
  for (const r of history?.records ?? []) if (!byDate.has(r.date.slice(0, 10)) || r.status === "LATE") byDate.set(r.date.slice(0, 10), r.status);
  const leading = (first.getUTCDay() + 6) % 7; // Monday-first grid
  const days = Array.from({ length: last.getUTCDate() }, (_, i) => new Date(Date.UTC(y, m - 1, i + 1)));
  const s = history?.summary;

  return (
    <Page>
      <div className="mb-lg flex flex-col justify-between gap-md md:flex-row md:items-end">
        <div>
          <h1 className="font-title-1 text-title-1 text-on-surface">{person ? `${fullName(person)}'s attendance` : "My Attendance History"}</h1>
          <p className="text-on-surface-variant">Review attendance records and statistics.</p>
        </div>
        <div className="flex items-center gap-xs rounded-lg border border-outline-variant bg-surface-container-lowest p-1">
          <Link href={monthLink(-1)} aria-label="Previous month" className="rounded-md p-1 hover:bg-surface-container-high">
            <span className="material-symbols-outlined">chevron_left</span>
          </Link>
          <span className="min-w-[9rem] text-center font-headline text-headline text-on-surface">{fmtMonth(first)}</span>
          <Link href={monthLink(1)} aria-label="Next month" className="rounded-md p-1 hover:bg-surface-container-high">
            <span className="material-symbols-outlined">chevron_right</span>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-lg lg:grid-cols-3">
        <div className="flex flex-col gap-lg">
          <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
            <h2 className="mb-sm border-b border-outline-variant/30 pb-xs font-headline text-headline text-on-surface">Summary</h2>
            {s ? (
              <dl className="flex flex-col gap-sm">
                {[
                  ["check_circle", "Attendance rate", `${s.attendanceRate}%`],
                  ["event_available", "Days present", `${s.daysPresent} / ${s.workingDays}`],
                  ["warning", "Late days", `${s.lateDays}`],
                  ["schedule", "Total hours", `${s.totalHours}h`],
                  ["avg_time", "Average per day", `${s.averageHours}h`],
                ].map(([icon, label, value]) => (
                  <div key={label} className="flex items-center justify-between">
                    <dt className="flex items-center gap-xs font-body text-footnote text-on-surface-variant">
                      <span className="material-symbols-outlined text-[18px]">{icon}</span>
                      {label}
                    </dt>
                    <dd className="font-headline text-headline text-on-surface">{value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-on-surface-variant">This month hasn&apos;t started yet.</p>
            )}
          </section>

          <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
            <h2 className="mb-sm font-headline text-headline text-on-surface">Monthly Overview</h2>
            <div className="grid grid-cols-7 gap-1 text-center">
              {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                <span key={i} className="font-footnote text-[11px] text-on-surface-variant">{d}</span>
              ))}
              {Array.from({ length: leading }, (_, i) => <span key={`pad${i}`} />)}
              {days.map((d) => {
                const key = d.toISOString().slice(0, 10);
                const weekend = d.getUTCDay() === 0 || d.getUTCDay() === 6;
                const future = d > now;
                const status = byDate.get(key) ?? (weekend || future ? undefined : "ABSENT");
                return (
                  <span
                    key={key}
                    title={`${fmtDay(d)}${status ? ` · ${status.replace("_", " ").toLowerCase()}` : ""}`}
                    className={`flex aspect-square items-center justify-center rounded-md font-footnote text-[12px] ${status ? CELL[status] : weekend ? "text-outline" : "bg-surface-container-low text-on-surface-variant"}`}
                  >
                    {d.getUTCDate()}
                  </span>
                );
              })}
            </div>
            <ul className="mt-sm flex flex-wrap gap-sm font-footnote text-[11px] text-on-surface-variant">
              {[["bg-success/40", "Present"], ["bg-warning/50", "Late"], ["bg-error-container", "Absent"], ["bg-secondary-container/60", "Remote"]].map(([c, l]) => (
                <li key={l} className="flex items-center gap-1">
                  <span className={`h-2.5 w-2.5 rounded-sm ${c}`} />
                  {l}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow lg:col-span-2">
          <header className="flex items-center justify-between border-b border-outline-variant/40 px-md py-sm">
            <h2 className="font-headline text-headline text-on-surface">Daily Records</h2>
            <DownloadCsv
              filename={`attendance-${first.toISOString().slice(0, 7)}.csv`}
              header={["Date", "Clock in", "Clock out", "Hours", "Status"]}
              rows={(history?.records ?? []).map((r) => [r.date.slice(0, 10), fmtTime(r.clockIn), r.clockOut ? fmtTime(r.clockOut) : "", r.hours ?? "", r.status])}
            />
          </header>
          {history?.records.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-surface-container-low font-footnote text-footnote text-on-surface-variant">
                  <tr>
                    <th className="px-md py-sm font-semibold">Date</th>
                    <th className="px-md py-sm font-semibold">Clock in</th>
                    <th className="px-md py-sm font-semibold">Clock out</th>
                    <th className="px-md py-sm font-semibold">Total hours</th>
                    <th className="px-md py-sm font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/40 font-body text-footnote text-on-surface">
                  {history.records.map((r) => (
                    <tr key={r.id}>
                      <td className="px-md py-sm font-semibold">{fmtDay(r.date)}</td>
                      <td className="px-md py-sm tabular-nums">{fmtTime(r.clockIn)}</td>
                      <td className="px-md py-sm tabular-nums">{r.clockOut ? fmtTime(r.clockOut) : <span className="text-primary">Working…</span>}</td>
                      <td className="px-md py-sm tabular-nums">{r.hours !== null ? `${Math.floor(r.hours)}h ${Math.round((r.hours % 1) * 60)}m` : "—"}</td>
                      <td className="px-md py-sm"><StatusChip status={r.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState icon="event_note" title="No records this month" body="Clock in from the Clock In/Out screen to start your record." action={{ label: "Clock In", href: "/time/clock" }} />
          )}
        </section>
      </div>
    </Page>
  );
}
