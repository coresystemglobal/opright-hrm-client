// Stitch screen "Team Attendance", backed by /api/v1/attendance/team.
import type { Metadata } from "next";
import Link from "next/link";
import { serverApi } from "@/lib/server/api";
import { fmtDay, fmtTime, fullName } from "@/lib/format";
import type { TeamAttendance } from "@/lib/types";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState, Page, ProgressRing, StatusChip } from "@/components/ui/kit";

export const metadata: Metadata = { title: "Team attendance" };

const STATE_LABEL: Record<string, string> = { CLOCKED_IN: "Working", CLOCKED_OUT: "Done for today", ON_LEAVE: "On leave", NOT_CLOCKED_IN: "Not clocked in" };

export default async function TeamAttendancePage({ searchParams }: PageProps<"/time/team">) {
  const { date } = await searchParams;
  const day = typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : new Date().toISOString().slice(0, 10);
  const data = await serverApi<TeamAttendance>(`api/v1/attendance/team?date=${day}`);
  const shift = (n: number) => new Date(new Date(day).getTime() + n * 864e5).toISOString().slice(0, 10);
  const expected = data.summary.total - data.summary.onLeave;
  const rate = expected ? Math.round((data.summary.present / expected) * 100) : 0;
  const attention = data.employees.filter((e) => e.state === "NOT_CLOCKED_IN" || e.status === "LATE");

  return (
    <Page>
      <div className="mb-lg flex flex-col justify-between gap-md md:flex-row md:items-end">
        <div>
          <h1 className="font-title-1 text-title-1 text-on-surface">Team Attendance</h1>
          <p className="text-on-surface-variant">Real-time overview of your team&apos;s status.</p>
        </div>
        <div className="flex items-center gap-xs rounded-lg border border-outline-variant bg-surface-container-lowest p-1">
          <Link href={`?date=${shift(-1)}`} aria-label="Previous day" className="rounded-md p-1 hover:bg-surface-container-high">
            <span className="material-symbols-outlined">chevron_left</span>
          </Link>
          <span className="flex min-w-[9rem] items-center justify-center gap-xs font-headline text-headline text-on-surface">
            <span className="material-symbols-outlined text-[18px]">calendar_today</span>
            {fmtDay(day)}
          </span>
          <Link href={`?date=${shift(1)}`} aria-label="Next day" className="rounded-md p-1 hover:bg-surface-container-high">
            <span className="material-symbols-outlined">chevron_right</span>
          </Link>
        </div>
      </div>

      <div className="mb-lg grid grid-cols-1 gap-lg lg:grid-cols-3">
        <section className="flex flex-col items-center rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow lg:col-span-2 sm:flex-row sm:gap-xl">
          <ProgressRing value={rate} size={140} stroke={12}>
            <span className="font-title-1 text-title-1 text-on-surface">{rate}%</span>
            <span className="font-footnote text-footnote text-on-surface-variant">Present</span>
          </ProgressRing>
          <dl className="mt-md grid flex-1 grid-cols-2 gap-md sm:mt-0 sm:grid-cols-4">
            {[
              ["Team", data.summary.total, "text-on-surface"],
              ["Present", data.summary.present, "text-success"],
              ["Late", data.summary.late, "text-warning"],
              ["On leave", data.summary.onLeave, "text-primary"],
            ].map(([label, value, tone]) => (
              <div key={label as string}>
                <dt className="font-footnote text-footnote text-on-surface-variant">{label}</dt>
                <dd className={`font-title-1 text-title-1 ${tone}`}>{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={`rounded-xl border p-md ${attention.length ? "border-error/30 bg-error-container/30" : "border-outline-variant/50 bg-surface-container-lowest"}`}>
          <h2 className="mb-sm flex items-center gap-xs font-headline text-headline text-on-surface">
            <span className={`material-symbols-outlined ${attention.length ? "text-error" : "text-success"}`}>{attention.length ? "warning" : "task_alt"}</span>
            Attention Needed
          </h2>
          {attention.length ? (
            <ul className="flex flex-col gap-xs">
              {attention.slice(0, 5).map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-sm rounded-lg bg-surface-container-lowest px-sm py-xs">
                  <span className="min-w-0">
                    <span className="block truncate font-headline text-footnote text-on-surface">{fullName(e)}</span>
                    <span className="block font-footnote text-[12px] text-error">{e.status === "LATE" ? `Late arrival ${fmtTime(e.clockIn)}` : "Not clocked in"}</span>
                  </span>
                  <Link href={`/time/attendance?employee=${e.id}`} className="font-footnote text-footnote text-primary hover:underline">Review</Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="font-body text-footnote text-on-surface-variant">Everyone expected is in.</p>
          )}
        </section>
      </div>

      <section className="overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow">
        <header className="border-b border-outline-variant/40 px-md py-sm">
          <h2 className="font-headline text-headline text-on-surface">Team Status</h2>
        </header>
        {data.employees.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-surface-container-low font-footnote text-footnote text-on-surface-variant">
                <tr>
                  <th className="px-md py-sm font-semibold">Employee</th>
                  <th className="px-md py-sm font-semibold">Status</th>
                  <th className="px-md py-sm font-semibold">Time in</th>
                  <th className="px-md py-sm font-semibold">Hours</th>
                  <th className="px-md py-sm" />
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/40">
                {data.employees.map((e) => (
                  <tr key={e.id}>
                    <td className="px-md py-sm">
                      <div className="flex items-center gap-sm">
                        <Avatar src={e.avatarUrl} firstName={e.firstName} lastName={e.lastName} size={32} />
                        <div>
                          <p className="font-headline text-footnote text-on-surface">{fullName(e)}</p>
                          <p className="font-footnote text-[12px] text-on-surface-variant">{e.jobTitle}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-md py-sm">
                      <StatusChip status={e.status === "LATE" ? "LATE" : e.state} label={e.state === "ON_LEAVE" ? e.leaveType ?? "On leave" : e.status === "LATE" ? "Late" : STATE_LABEL[e.state]} />
                    </td>
                    <td className="px-md py-sm font-body text-footnote tabular-nums text-on-surface">
                      {e.clockIn ? fmtTime(e.clockIn) : "—"}
                      {e.clockOut && <span className="text-on-surface-variant"> (out {fmtTime(e.clockOut)})</span>}
                    </td>
                    <td className="px-md py-sm font-body text-footnote tabular-nums text-on-surface">{e.hours ? `${e.hours.toFixed(1)}h` : "—"}</td>
                    <td className="px-md py-sm text-right">
                      <Link href={`/time/attendance?employee=${e.id}`} aria-label={`${fullName(e)} history`} className="text-on-surface-variant hover:text-primary">
                        <span className="material-symbols-outlined">history</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon="groups" title="No team members" body="People who report to you will show up here." />
        )}
      </section>
    </Page>
  );
}
