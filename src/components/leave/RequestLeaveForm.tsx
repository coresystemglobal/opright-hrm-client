"use client";

import { useMemo, useState } from "react";
import type { Holiday, LeaveBalance } from "@/lib/types";
import { useApiForm } from "@/components/ui/useApiForm";
import { FormError } from "@/components/ui/Dialog";
import { fmtDay, fmtMonth } from "@/lib/format";
import { inputClass, primaryButton, secondaryButton } from "@/components/ui/kit";

const iso = (d: Date) => d.toISOString().slice(0, 10);
const utc = (s: string) => new Date(`${s}T00:00:00Z`);
const daysFromNow = (days: number) => iso(new Date(Date.now() + days * 864e5));
const ICONS: Record<string, string> = { ANNUAL: "flight_takeoff", SICK: "medical_services", PERSONAL: "self_improvement", PARENTAL: "child_friendly", UNPAID: "money_off" };

export function RequestLeaveForm({ balances, holidays }: { balances: LeaveBalance[]; holidays: Holiday[] }) {
  const { busy, error, setError, submit } = useApiForm();
  const [typeId, setTypeId] = useState(balances[0]?.leaveType.id ?? "");
  const [start, setStart] = useState<string | null>(null);
  const [end, setEnd] = useState<string | null>(null);
  const [halfDay, setHalfDay] = useState(false);
  const [reason, setReason] = useState("");
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
  });

  const holidaySet = useMemo(() => new Map(holidays.map((h) => [h.date.slice(0, 10), h.name])), [holidays]);
  const balance = balances.find((b) => b.leaveType.id === typeId);
  const today = iso(new Date());

  const days = useMemo(() => {
    if (!start) return 0;
    if (halfDay) return 0.5;
    let n = 0;
    for (let d = utc(start); d <= utc(end ?? start); d = new Date(d.getTime() + 864e5)) {
      const dow = d.getUTCDay();
      if (dow !== 0 && dow !== 6 && !holidaySet.has(iso(d))) n++;
    }
    return n;
  }, [start, end, halfDay, holidaySet]);

  const noticeFrom = balance ? daysFromNow(balance.leaveType.minNoticeDays) : today;
  const warnings = [
    balance && days > balance.available ? `You only have ${balance.available} day(s) of ${balance.leaveType.name} available.` : null,
    balance && start && start < noticeFrom ? `${balance.leaveType.name} needs ${balance.leaveType.minNoticeDays} day(s) notice.` : null,
    start && !days ? "Those dates contain no working days." : null,
  ].filter(Boolean) as string[];

  function pick(day: string) {
    setError(null);
    if (!start || end || day < start) {
      setStart(day);
      setEnd(null);
    } else {
      setEnd(day);
      setHalfDay(false);
    }
  }

  function send() {
    if (!start) return setError("Choose your dates on the calendar.");
    submit(
      "api/v1/leave/requests",
      { json: { leaveTypeId: typeId, startDate: start, endDate: end ?? start, halfDay, reason: reason.trim() || undefined } },
      { success: "Leave requested. Your manager has been notified.", redirectTo: "/leave/my" },
    );
  }

  const months = [month, new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 1))];
  const inRange = (d: string) => start && d >= start && d <= (end ?? start);

  return (
    <div className="flex flex-col gap-lg">
      <section>
        <h2 className="mb-sm font-headline text-headline text-on-surface">Select Leave Type</h2>
        <div className="grid grid-cols-2 gap-sm md:grid-cols-5" role="radiogroup" aria-label="Leave type">
          {balances.map((b) => {
            const active = b.leaveType.id === typeId;
            return (
              <button
                key={b.leaveType.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setTypeId(b.leaveType.id)}
                className={`flex flex-col items-center gap-xs rounded-xl border p-md text-center transition-all ${active ? "border-2 border-primary-container bg-primary-fixed/40 shadow-sm" : "border-outline-variant bg-surface-container-lowest hover:border-outline"}`}
              >
                <span className={`material-symbols-outlined ${active ? "text-primary" : "text-on-surface-variant"}`}>{ICONS[b.leaveType.code] ?? "event"}</span>
                <span className="font-headline text-footnote text-on-surface">{b.leaveType.name}</span>
                <span className="font-footnote text-[12px] text-on-surface-variant">{b.available} days left</span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-lg lg:grid-cols-[1fr_16rem]">
        <div className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md">
          <div className="mb-sm flex items-center justify-between">
            <h2 className="font-headline text-headline text-on-surface">Select Dates</h2>
            <div className="flex gap-xs">
              <button type="button" aria-label="Previous month" onClick={() => setMonth(new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() - 1, 1)))} className="rounded-md p-1 hover:bg-surface-container-high">
                <span className="material-symbols-outlined">chevron_left</span>
              </button>
              <button type="button" aria-label="Next month" onClick={() => setMonth(new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 1)))} className="rounded-md p-1 hover:bg-surface-container-high">
                <span className="material-symbols-outlined">chevron_right</span>
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-lg md:grid-cols-2">
            {months.map((m) => {
              const lead = (m.getUTCDay() + 6) % 7;
              const count = new Date(Date.UTC(m.getUTCFullYear(), m.getUTCMonth() + 1, 0)).getUTCDate();
              return (
                <div key={iso(m)}>
                  <p className="mb-xs text-center font-headline text-footnote text-on-surface">{fmtMonth(m)}</p>
                  <div className="grid grid-cols-7 gap-0.5 text-center">
                    {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => (
                      <span key={d} className="py-1 font-footnote text-[11px] text-on-surface-variant">{d}</span>
                    ))}
                    {Array.from({ length: lead }, (_, i) => <span key={`p${i}`} />)}
                    {Array.from({ length: count }, (_, i) => {
                      const d = iso(new Date(Date.UTC(m.getUTCFullYear(), m.getUTCMonth(), i + 1)));
                      const dow = (lead + i) % 7;
                      const weekend = dow >= 5;
                      const holiday = holidaySet.get(d);
                      const past = d < today;
                      const edge = d === start || d === end;
                      return (
                        <button
                          key={d}
                          type="button"
                          disabled={past}
                          title={holiday ?? undefined}
                          onClick={() => pick(d)}
                          aria-pressed={Boolean(inRange(d))}
                          aria-label={`${fmtDay(d)}${holiday ? `, ${holiday}` : ""}`}
                          className={`relative flex aspect-square items-center justify-center rounded-lg font-footnote text-footnote transition-colors ${
                            edge
                              ? "bg-primary-container font-semibold text-on-primary-container"
                              : inRange(d)
                                ? weekend || holiday
                                  ? "bg-primary-fixed/30 text-on-surface-variant"
                                  : "bg-primary-fixed text-on-primary-fixed"
                                : past
                                  ? "text-outline-variant"
                                  : weekend
                                    ? "text-on-surface-variant hover:bg-surface-container-high"
                                    : "text-on-surface hover:bg-surface-container-high"
                          }`}
                        >
                          {i + 1}
                          {holiday && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-tertiary" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-sm font-footnote text-footnote text-on-surface-variant">Click a start date, then an end date. Dots mark public holidays.</p>
        </div>

        <aside className="flex flex-col gap-md rounded-xl bg-surface-container-low p-md">
          <div className="text-center">
            <p className="font-footnote text-footnote text-on-surface-variant">Duration</p>
            <p className="font-display text-display text-primary">{days}</p>
            <p className="font-footnote text-footnote text-on-surface-variant">working day{days === 1 ? "" : "s"}</p>
            {start && <p className="mt-xs font-footnote text-footnote text-on-surface">{end && end !== start ? `${fmtDay(start)} – ${fmtDay(end)}` : fmtDay(start)}</p>}
          </div>
          {start && (!end || end === start) && (
            <label className="flex items-center gap-sm font-body text-footnote text-on-surface">
              <input type="checkbox" checked={halfDay} onChange={(e) => setHalfDay(e.target.checked)} className="rounded border-outline-variant text-primary focus:ring-primary" />
              Half day
            </label>
          )}
          {balance && (
            <p className="font-footnote text-footnote text-on-surface-variant">
              Balance after: <strong className="text-on-surface">{Math.max(0, balance.available - days)} days</strong>
            </p>
          )}
          {warnings.map((w) => (
            <p key={w} className="flex gap-xs rounded-lg bg-warning/15 p-xs font-footnote text-footnote text-on-surface">
              <span className="material-symbols-outlined text-[18px] text-warning">warning</span>
              {w}
            </p>
          ))}
        </aside>
      </section>

      <section>
        <label className="flex flex-col gap-xs">
          <span className="font-headline text-headline text-on-surface">Reason (Optional)</span>
          <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3} maxLength={500} placeholder="Add any details for your manager…" className={inputClass} />
        </label>
      </section>

      <FormError message={error} />
      <div className="flex justify-end gap-sm">
        <a href="/leave/my" className={secondaryButton}>Cancel</a>
        <button type="button" onClick={send} disabled={busy || !start || !days} className={primaryButton}>
          {busy && <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>}
          Submit Request
        </button>
      </div>
    </div>
  );
}
