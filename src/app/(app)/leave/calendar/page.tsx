// Stitch screen "Team Leave Calendar", backed by /api/v1/leave/calendar.
import type { Metadata } from "next";
import Link from "next/link";
import { serverApi } from "@/lib/server/api";
import { fmtMonth, fmtRange, fullName } from "@/lib/format";
import type { Department, Holiday, LeaveRequest } from "@/lib/types";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState, Page, PageHeader } from "@/components/ui/kit";
import { LeaveTabs } from "@/components/leave/LeaveTabs";
import "./styles.css";

export const metadata: Metadata = { title: "Team calendar" };

export default async function TeamCalendarPage({ searchParams }: PageProps<"/leave/calendar">) {
  const sp = await searchParams;
  const now = new Date();
  const [y, m] = typeof sp.month === "string" && /^\d{4}-\d{2}$/.test(sp.month) ? sp.month.split("-").map(Number) : [now.getUTCFullYear(), now.getUTCMonth() + 1];
  const department = typeof sp.department === "string" ? sp.department : "";
  const first = new Date(Date.UTC(y, m - 1, 1));
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const from = first.toISOString().slice(0, 10);
  const to = new Date(Date.UTC(y, m - 1, days)).toISOString().slice(0, 10);

  const [data, departments] = await Promise.all([
    serverApi<{ leave: LeaveRequest[]; holidays: Holiday[] }>(`api/v1/leave/calendar?from=${from}&to=${to}${department ? `&departmentId=${department}` : ""}`),
    serverApi<Department[]>("api/v1/departments"),
  ]);
  const people = new Map<string, { person: LeaveRequest["employee"]; items: LeaveRequest[] }>();
  for (const l of data.leave) {
    const entry = people.get(l.employee.id) ?? { person: l.employee, items: [] };
    entry.items.push(l);
    people.set(l.employee.id, entry);
  }
  const holidayDays = new Set(data.holidays.map((h) => new Date(h.date).getUTCDate()));
  const types = [...new Map(data.leave.map((l) => [l.leaveType.id, l.leaveType])).values()];
  const monthHref = (offset: number) => {
    const d = new Date(Date.UTC(y, m - 1 + offset, 1));
    return `?month=${d.toISOString().slice(0, 7)}${department ? `&department=${department}` : ""}`;
  };
  const col = (iso: string, clampEnd = false) => {
    const d = new Date(iso);
    if (d < first) return 1;
    if (d.getUTCMonth() !== m - 1 || d.getUTCFullYear() !== y) return clampEnd ? days : 1;
    return d.getUTCDate();
  };
  const today = now.getUTCFullYear() === y && now.getUTCMonth() === m - 1 ? now.getUTCDate() : null;

  return (
    <Page wide>
      <PageHeader
        title="Team Leave Calendar"
        subtitle="Overview of team availability and scheduled time off."
        actions={
          <div className="flex flex-wrap items-center gap-sm">
            <div className="flex items-center gap-xs rounded-lg border border-outline-variant bg-surface-container-lowest p-1">
              <Link href={monthHref(-1)} aria-label="Previous month" className="rounded-md p-1 hover:bg-surface-container-high">
                <span className="material-symbols-outlined">chevron_left</span>
              </Link>
              <span className="min-w-[9rem] text-center font-headline text-headline text-on-surface">{fmtMonth(first)}</span>
              <Link href={monthHref(1)} aria-label="Next month" className="rounded-md p-1 hover:bg-surface-container-high">
                <span className="material-symbols-outlined">chevron_right</span>
              </Link>
            </div>
            <form className="flex items-center gap-xs" action="">
              <input type="hidden" name="month" value={first.toISOString().slice(0, 7)} />
              <select name="department" defaultValue={department} aria-label="Department" className="rounded-lg border border-outline-variant bg-surface-container-lowest py-2 pl-3 pr-8 font-body text-footnote text-on-surface">
                <option value="">All departments</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
              <button type="submit" className="rounded-lg bg-surface-container-high px-sm py-2 font-headline text-footnote text-primary hover:bg-surface-variant">Apply</button>
            </form>
          </div>
        }
      />
      <LeaveTabs active="/leave/calendar" />

      <section className="overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow">
        <div className="overflow-x-auto">
          <div className="gantt" style={{ "--days": days } as React.CSSProperties}>
            <div className="gantt-head sticky left-0 z-10 bg-surface-container-low px-md py-sm font-footnote text-footnote font-semibold text-on-surface-variant">Team member</div>
            {Array.from({ length: days }, (_, i) => {
              const d = new Date(Date.UTC(y, m - 1, i + 1));
              const weekend = d.getUTCDay() === 0 || d.getUTCDay() === 6;
              return (
                <div key={i} className={`gantt-head flex flex-col items-center justify-center py-xs font-footnote text-[11px] ${weekend || holidayDays.has(i + 1) ? "bg-surface-container text-on-surface-variant" : "bg-surface-container-low text-on-surface"} ${today === i + 1 ? "!bg-primary-container !text-on-primary-container" : ""}`}>
                  <span>{d.toLocaleDateString("en-GB", { weekday: "narrow", timeZone: "UTC" })}</span>
                  <span className="font-semibold">{i + 1}</span>
                </div>
              );
            })}

            {[...people.values()].map(({ person, items }) => (
              <div key={person.id} className="gantt-row">
                <div className="sticky left-0 z-10 flex items-center gap-sm border-r border-outline-variant/40 bg-surface-container-lowest px-md py-sm">
                  <Avatar src={person.avatarUrl} firstName={person.firstName} lastName={person.lastName} size={28} />
                  <span className="min-w-0">
                    <span className="block truncate font-headline text-footnote text-on-surface">{fullName(person)}</span>
                    <span className="block truncate font-footnote text-[11px] text-on-surface-variant">{person.department?.name ?? person.jobTitle}</span>
                  </span>
                </div>
                {Array.from({ length: days }, (_, i) => {
                  const d = new Date(Date.UTC(y, m - 1, i + 1));
                  const off = d.getUTCDay() === 0 || d.getUTCDay() === 6 || holidayDays.has(i + 1);
                  return <div key={i} className={`gantt-cell ${off ? "bg-surface-container-low" : ""}`} style={{ gridColumn: i + 2 }} />;
                })}
                {items.map((l) => (
                  <div
                    key={l.id}
                    title={`${l.leaveType.name} · ${fmtRange(l.startDate, l.endDate)}${l.status === "PENDING" ? " (pending)" : ""}`}
                    className={`gantt-bar z-[1] mx-0.5 my-2 truncate rounded-md px-xs font-footnote text-[11px] leading-6 text-white ${l.status === "PENDING" ? "opacity-60 [background-image:repeating-linear-gradient(45deg,transparent,transparent_4px,rgba(255,255,255,.25)_4px,rgba(255,255,255,.25)_8px)]" : ""}`}
                    style={{ gridColumn: `${col(l.startDate) + 1} / ${col(l.endDate, true) + 2}`, background: l.leaveType.color ?? "var(--color-primary-container)" }}
                  >
                    {l.leaveType.name}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
        {people.size === 0 && <EmptyState icon="event_available" title="Everyone's in this month" body="No approved or pending leave in this period." />}
        <footer className="flex flex-wrap items-center gap-md border-t border-outline-variant/40 px-md py-sm font-footnote text-footnote text-on-surface-variant">
          <span className="font-semibold">Legend:</span>
          {types.map((t) => (
            <span key={t.id} className="flex items-center gap-xs">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: t.color ?? "var(--color-primary-container)" }} />
              {t.name}
            </span>
          ))}
          <span className="flex items-center gap-xs"><span className="h-2.5 w-4 rounded-sm bg-outline opacity-60 [background-image:repeating-linear-gradient(45deg,transparent,transparent_2px,rgba(255,255,255,.5)_2px,rgba(255,255,255,.5)_4px)]" />Pending</span>
          {data.holidays.map((h) => (
            <span key={h.id} className="flex items-center gap-xs">
              <span className="material-symbols-outlined text-[16px] text-tertiary">celebration</span>
              {h.name} ({new Date(h.date).getUTCDate()})
            </span>
          ))}
        </footer>
      </section>
    </Page>
  );
}
