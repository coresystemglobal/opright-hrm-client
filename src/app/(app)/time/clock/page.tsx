// Stitch screen "Clock In/Out", backed by /api/v1/attendance.
import type { Metadata } from "next";
import Link from "next/link";
import { serverApiOr } from "@/lib/server/api";
import { fmtTime, titleCase } from "@/lib/format";
import type { AttendanceHistory, AttendanceToday } from "@/lib/types";
import { ClockControl } from "@/components/attendance/ClockControl";
import { LiveClock } from "@/components/attendance/LiveClock";
import { EmptyState, Page, StatusChip } from "@/components/ui/kit";
import "./styles.css";

export const metadata: Metadata = { title: "Clock in/out" };

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

export default async function ClockPage() {
  const today = await serverApiOr<AttendanceToday | null>("api/v1/attendance/today", null);
  if (!today) {
    return (
      <Page>
        <EmptyState icon="badge" title="No employee profile" body="Clocking in needs an employee record linked to your login. Ask HR to link one." />
      </Page>
    );
  }
  const now = new Date();
  const monday = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7)));
  const week = await serverApiOr<AttendanceHistory | null>(`api/v1/attendance/history?from=${monday.toISOString().slice(0, 10)}&to=${now.toISOString().slice(0, 10)}`, null);
  const hoursByDay = DAYS.map((label, i) => {
    const date = new Date(monday.getTime() + i * 864e5).toISOString().slice(0, 10);
    const hours = (week?.records ?? []).filter((r) => r.date.slice(0, 10) === date).reduce((s, r) => s + (r.hours ?? 0), 0);
    return { label, hours, isToday: date === now.toISOString().slice(0, 10) };
  });
  const target = 40;

  return (
    <Page>
      <div className="mb-lg">
        <h1 className="font-title-1 text-title-1 text-on-surface">Attendance</h1>
        <p className="text-on-surface-variant">Log your daily hours. Work day starts at {today.policy.workDayStart}.</p>
      </div>
      <div className="grid grid-cols-1 gap-lg lg:grid-cols-3">
        {/* Clock action */}
        <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-[24px] border border-outline-variant/20 bg-surface-container-lowest p-xl shadow-sm">
          <LiveClock />
          <div className="relative z-10 flex flex-col items-center gap-md">
            <ClockControl />
          </div>
        </div>

        <div className="flex flex-col gap-lg lg:col-span-2">
          {/* Today's log */}
          <section className="flex-grow rounded-[24px] border border-outline-variant/20 bg-surface-container-lowest p-lg shadow-sm">
            <div className="mb-md flex items-center justify-between">
              <h2 className="font-title-2 text-title-2 text-on-surface">Today&apos;s Log</h2>
              <Link href="/time/attendance" className="font-footnote text-footnote text-primary hover:underline">History</Link>
            </div>
            {today.todayRecords.length ? (
              <ol className="relative flex flex-col gap-md border-l border-outline-variant pl-lg">
                {today.todayRecords.map((r) => (
                  <li key={r.id} className="relative">
                    <span className="absolute -left-[31px] top-1 flex h-4 w-4 items-center justify-center rounded-full border-2 border-surface-container-lowest bg-primary-container" />
                    <div className="flex items-center justify-between gap-md rounded-xl bg-surface-container-low p-sm">
                      <div>
                        <p className="font-headline text-headline text-on-surface">
                          {fmtTime(r.clockIn)} – {r.clockOut ? fmtTime(r.clockOut) : "now"}
                        </p>
                        <p className="font-footnote text-footnote text-on-surface-variant">
                          {titleCase(r.source)}
                          {r.notes ? ` · ${r.notes}` : ""}
                        </p>
                      </div>
                      <StatusChip status={r.status} />
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="font-body text-body text-on-surface-variant">You haven&apos;t clocked in today.</p>
            )}
          </section>

          {/* Weekly summary */}
          <section className="rounded-[24px] border border-outline-variant/20 bg-surface-container-lowest p-lg shadow-sm">
            <div className="mb-lg flex items-center justify-between">
              <h2 className="font-title-2 text-title-2 text-on-surface">Weekly Summary</h2>
              <span className="rounded-full bg-primary-fixed px-sm py-1 font-headline text-footnote text-on-primary-fixed-variant">
                {today.weekHours.toFixed(1)} / {target} hrs
              </span>
            </div>
            <div className="flex h-40 items-end justify-between gap-md">
              {hoursByDay.map((d) => (
                <div key={d.label} className="flex h-full flex-1 flex-col items-center justify-end gap-xs" title={`${d.label}: ${d.hours.toFixed(1)} h`}>
                  <span className="font-footnote text-[11px] tabular-nums text-on-surface-variant">{d.hours ? d.hours.toFixed(1) : ""}</span>
                  <div className="flex w-full max-w-[24px] flex-1 items-end overflow-hidden rounded-t-[4px] bg-surface-container-high">
                    <div className={`w-full rounded-t-[4px] ${d.isToday ? "bg-primary-container" : "bg-primary-fixed-dim"}`} style={{ height: `${Math.min(100, (d.hours / 10) * 100)}%` }} />
                  </div>
                  <span className={`font-footnote text-footnote ${d.isToday ? "font-semibold text-primary" : "text-on-surface-variant"}`}>{d.label}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </Page>
  );
}
