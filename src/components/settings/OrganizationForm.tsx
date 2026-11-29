"use client";

import { useApiForm } from "@/components/ui/useApiForm";
import { Field, FormError } from "@/components/ui/Dialog";
import { inputClass, primaryButton } from "@/components/ui/kit";

export type Org = {
  name: string;
  slug: string;
  logoUrl: string | null;
  billingEmail: string | null;
  billingPlan: string;
  settings: {
    branding?: { primaryColor?: string };
    localization?: { currency?: string; dateFormat?: string };
    attendance?: { timezone?: string; workDayStart?: string; lateGraceMinutes?: number; halfDayHours?: number };
  };
  _count: { users: number; jobs: number; candidates: number };
};

const TIMEZONES = ["Africa/Lagos", "Africa/Accra", "Africa/Nairobi", "Africa/Johannesburg", "Europe/London", "Europe/Berlin", "America/New_York", "America/Chicago", "America/Los_Angeles", "Asia/Dubai", "Asia/Kolkata", "Asia/Singapore", "UTC"];

export function OrganizationForm({ org, canEdit }: { org: Org; canEdit: boolean }) {
  const { busy, error, submit } = useApiForm();
  const s = org.settings ?? {};

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    submit(
      "api/v1/organizations/me",
      {
        method: "PATCH",
        json: {
          name: v("name"),
          slug: v("slug"),
          billingEmail: v("billingEmail") || undefined,
          logoUrl: v("logoUrl") || undefined,
          settings: {
            branding: { primaryColor: v("primaryColor") },
            localization: { currency: v("currency").toUpperCase(), dateFormat: v("dateFormat") },
            attendance: { timezone: v("timezone"), workDayStart: v("workDayStart"), lateGraceMinutes: Number(v("lateGraceMinutes")), halfDayHours: Number(v("halfDayHours")) },
          },
        },
      },
      { success: "Organization settings saved" },
    );
  }

  const section = "rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg card-shadow";
  const h2 = "mb-md flex items-center gap-xs font-title-3 text-title-3 text-on-surface";
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-lg">
      <fieldset disabled={!canEdit} className="contents">
        <section className={section}>
          <h2 className={h2}><span className="material-symbols-outlined text-primary">domain</span>Company Profile</h2>
          <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
            <Field label="Company name"><input name="name" required minLength={2} defaultValue={org.name} className={inputClass} /></Field>
            <Field label="Workspace URL name" hint="Used when an email belongs to several organizations."><input name="slug" required pattern="[a-z0-9-]{3,40}" defaultValue={org.slug} className={inputClass} /></Field>
            <Field label="Billing email"><input name="billingEmail" type="email" defaultValue={org.billingEmail ?? ""} className={inputClass} /></Field>
            <Field label="Plan"><input value={org.billingPlan} disabled className={`${inputClass} capitalize`} /></Field>
          </div>
        </section>

        <section className={section}>
          <h2 className={h2}><span className="material-symbols-outlined text-primary">palette</span>Branding</h2>
          <div className="grid grid-cols-1 gap-md sm:grid-cols-[auto_1fr_auto] sm:items-end">
            {org.logoUrl ? (
               
              <img src={org.logoUrl} alt="Company logo" className="h-16 w-16 rounded-lg border border-outline-variant object-contain" />
            ) : (
              <span className="flex h-16 w-16 items-center justify-center rounded-lg border border-dashed border-outline-variant text-outline"><span className="material-symbols-outlined">image</span></span>
            )}
            <Field label="Logo URL" hint="A square PNG or SVG, at least 400×400."><input name="logoUrl" type="url" defaultValue={org.logoUrl ?? ""} placeholder="https://…" className={inputClass} /></Field>
            <Field label="Accent colour"><input name="primaryColor" type="color" defaultValue={s.branding?.primaryColor ?? "#0066ff"} className="h-10 w-20 cursor-pointer rounded-lg border border-outline-variant bg-transparent" /></Field>
          </div>
        </section>

        <section className={section}>
          <h2 className={h2}><span className="material-symbols-outlined text-primary">language</span>Localization & Working Hours</h2>
          <div className="grid grid-cols-1 gap-md sm:grid-cols-3">
            <Field label="Time zone" hint="Clock-ins and lateness use this zone.">
              <select name="timezone" defaultValue={s.attendance?.timezone ?? "Africa/Lagos"} className={inputClass}>
                {TIMEZONES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </Field>
            <Field label="Default currency"><input name="currency" maxLength={3} defaultValue={s.localization?.currency ?? "NGN"} className={`${inputClass} uppercase`} /></Field>
            <Field label="Date format">
              <select name="dateFormat" defaultValue={s.localization?.dateFormat ?? "DD/MM/YYYY"} className={inputClass}>
                {["DD/MM/YYYY", "MM/DD/YYYY", "YYYY-MM-DD"].map((d) => <option key={d}>{d}</option>)}
              </select>
            </Field>
            <Field label="Work day starts"><input name="workDayStart" type="time" defaultValue={s.attendance?.workDayStart ?? "09:00"} className={inputClass} /></Field>
            <Field label="Late after (minutes)"><input name="lateGraceMinutes" type="number" min={0} max={240} defaultValue={s.attendance?.lateGraceMinutes ?? 15} className={inputClass} /></Field>
            <Field label="Half day below (hours)"><input name="halfDayHours" type="number" min={1} max={12} step="0.5" defaultValue={s.attendance?.halfDayHours ?? 4} className={inputClass} /></Field>
          </div>
        </section>
      </fieldset>
      <FormError message={error} />
      {canEdit && (
        <div className="flex justify-end">
          <button type="submit" disabled={busy} className={primaryButton}>
            {busy && <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>}
            Save changes
          </button>
        </div>
      )}
    </form>
  );
}
