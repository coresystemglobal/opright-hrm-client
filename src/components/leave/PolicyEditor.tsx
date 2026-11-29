"use client";

import { useState } from "react";
import type { Holiday, LeaveType } from "@/lib/types";
import { useApiForm } from "@/components/ui/useApiForm";
import { ActionButton } from "@/components/ui/ActionButton";
import { Field, FormError } from "@/components/ui/Dialog";
import { fmtDay } from "@/lib/format";
import { inputClass, primaryButton } from "@/components/ui/kit";

function Toggle({ name, defaultChecked, label, disabled }: { name: string; defaultChecked: boolean; label: string; disabled?: boolean }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-md">
      <span className="font-body text-footnote text-on-surface">{label}</span>
      <span className="relative inline-flex">
        <input type="checkbox" name={name} defaultChecked={defaultChecked} disabled={disabled} className="peer sr-only" />
        <span className="h-6 w-11 rounded-full bg-surface-container-highest transition-colors peer-checked:bg-primary-container peer-disabled:opacity-60" />
        <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

/** Edit (or create, when `type` is null) one leave type's rules. Read-only for non-HR. */
export function PolicyEditor({ type, canEdit }: { type: LeaveType | null; canEdit: boolean }) {
  const { busy, error, submit } = useApiForm<LeaveType>();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const num = (k: string) => (f.get(k) === "" || f.get(k) === null ? undefined : Number(f.get(k)));
    const body = {
      name: String(f.get("name")),
      description: String(f.get("description") || "") || undefined,
      // The API names these daysAllowed / carryOverDays; colour, minimum notice and max consecutive days have no
      // column yet, so they are not sent (the API would drop them anyway).
      daysAllowed: num("annualAllowance"),
      carryOverDays: num("carryOverLimit"),
      isPaid: f.get("isPaid") === "on",
      requiresApproval: f.get("requiresApproval") === "on",
      isActive: f.get("isActive") === "on",
    };
    if (type) submit(`api/v1/leave-types/${type.id}`, { method: "PATCH", json: body }, { success: "Policy saved" });
    else submit("api/v1/leave-types", { json: { ...body, code: String(f.get("code")).toUpperCase() } }, { success: "Leave type created", onDone: (t) => (window.location.search = `?type=${t.id}`) });
  }

  const ro = !canEdit;
  return (
    <form key={type?.id ?? "new"} onSubmit={onSubmit} className="flex flex-col gap-lg">
      <div className="flex flex-col gap-md sm:flex-row sm:items-end">
        <Field label="Name" className="flex-1"><input name="name" required defaultValue={type?.name} disabled={ro} className={`${inputClass} font-title-3 text-title-3`} /></Field>
        {!type && <Field label="Code"><input name="code" required pattern="[A-Za-z0-9_]+" placeholder="STUDY" className={`${inputClass} uppercase`} /></Field>}
        <Field label="Colour"><input name="color" type="color" defaultValue={type?.color ?? "#0066ff"} disabled={ro} className="h-10 w-16 cursor-pointer rounded-lg border border-outline-variant bg-transparent" /></Field>
      </div>
      <Field label="Description"><input name="description" defaultValue={type?.description ?? ""} disabled={ro} className={inputClass} /></Field>

      <div className="grid grid-cols-1 gap-md md:grid-cols-2">
        <section className="rounded-xl border border-outline-variant/50 p-md">
          <h3 className="mb-md flex items-center gap-xs font-title-3 text-title-3 text-on-surface">
            <span className="material-symbols-outlined text-primary">event_repeat</span>Accrual Rules
          </h3>
          <div className="flex flex-col gap-md">
            <Field label="Annual entitlement (days)"><input name="annualAllowance" type="number" min={0} step="0.5" required defaultValue={type?.annualAllowance ?? 10} disabled={ro} className={inputClass} /></Field>
            <Field label="Carry-over limit (days)" hint="Unused days up to this limit roll into next year."><input name="carryOverLimit" type="number" min={0} step="0.5" defaultValue={type?.carryOverLimit ?? 0} disabled={ro} className={inputClass} /></Field>
            <Toggle name="isPaid" defaultChecked={type?.isPaid ?? true} label="Paid leave" disabled={ro} />
          </div>
        </section>
        <section className="rounded-xl border border-outline-variant/50 p-md">
          <h3 className="mb-md flex items-center gap-xs font-title-3 text-title-3 text-on-surface">
            <span className="material-symbols-outlined text-primary">approval</span>Approval Workflow
          </h3>
          <div className="flex flex-col gap-md">
            <Toggle name="requiresApproval" defaultChecked={type?.requiresApproval ?? true} label="Requires manager approval" disabled={ro} />
            <Field label="Minimum notice (days)"><input name="minNoticeDays" type="number" min={0} defaultValue={type?.minNoticeDays ?? 0} disabled={ro} className={inputClass} /></Field>
            <Field label="Max consecutive working days" hint="Leave blank for no limit."><input name="maxConsecutiveDays" type="number" min={1} defaultValue={type?.maxConsecutiveDays ?? ""} disabled={ro} className={inputClass} /></Field>
          </div>
        </section>
      </div>
      <div className="flex items-center justify-between gap-md">
        <Toggle name="isActive" defaultChecked={type?.isActive ?? true} label="Available for new requests" disabled={ro} />
        {canEdit && (
          <button type="submit" disabled={busy} className={primaryButton}>
            {busy && <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>}
            {type ? "Save policy" : "Create leave type"}
          </button>
        )}
      </div>
      <FormError message={error} />
    </form>
  );
}

export function HolidaysEditor({ holidays, canEdit }: { holidays: Holiday[]; canEdit: boolean }) {
  const { busy, error, submit } = useApiForm();
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  return (
    <div className="flex flex-col gap-sm">
      <ul className="flex flex-col divide-y divide-outline-variant/40">
        {holidays.map((h) => (
          <li key={h.id} className="flex items-center justify-between gap-sm py-xs">
            <span>
              <span className="block font-headline text-footnote text-on-surface">{h.name}</span>
              <span className="block font-footnote text-[12px] text-on-surface-variant">{fmtDay(h.date)}</span>
            </span>
            {canEdit && (
              <ActionButton path={`api/v1/public-holidays/${h.id}`} method="DELETE" confirm="Remove?" success="Holiday removed" className="rounded-full p-1 text-on-surface-variant hover:bg-error-container/40 hover:text-error">
                <span className="material-symbols-outlined text-[18px]">delete</span>
              </ActionButton>
            )}
          </li>
        ))}
        {!holidays.length && <li className="py-xs font-footnote text-footnote text-on-surface-variant">No holidays set for this year.</li>}
      </ul>
      {canEdit && (
        <form
          className="flex flex-col gap-xs border-t border-outline-variant/40 pt-sm"
          onSubmit={(e) => {
            e.preventDefault();
            submit("api/v1/public-holidays", { json: { name, date } }, { success: "Holiday added", onDone: () => (setName(""), setDate("")) });
          }}
        >
          <input value={name} onChange={(e) => setName(e.target.value)} required placeholder="Holiday name" className={inputClass} />
          <div className="flex gap-xs">
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required className={inputClass} />
            <button type="submit" disabled={busy} className="rounded-lg bg-primary-container px-md font-headline text-footnote text-on-primary-container disabled:opacity-60">Add</button>
          </div>
          <FormError message={error} />
        </form>
      )}
    </div>
  );
}
