"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { EmployeeDetail } from "@/lib/types";
import { useApiForm } from "@/components/ui/useApiForm";
import { Field, FormError } from "@/components/ui/Dialog";
import { inputClass, primaryButton, secondaryButton } from "@/components/ui/kit";

type Option = { id: string; name: string };
type JobTitleOption = { id: string; name: string; departmentId: string };

// Browsers compile `pattern` with the regex `v` flag, where ( ) - must be escaped inside a class.
const PHONE = "\\+?[0-9 \\(\\)\\-]{7,20}";
const today = () => new Date().toISOString().slice(0, 10);

/**
 * Fields that only make sense together (an emergency contact needs a name and a phone; bank details need all
 * three). If any is filled, the rest become required — reported on the field itself, like native validation.
 */
function checkGroups(form: HTMLFormElement, groups: { fields: string[]; required: string[]; message: string }[]) {
  for (const group of groups) {
    const inputs = group.fields.map((name) => form.elements.namedItem(name) as HTMLInputElement);
    const started = inputs.some((i) => i.value.trim());
    for (const input of inputs) {
      const missing = started && group.required.includes(input.name) && !input.value.trim();
      input.setCustomValidity(missing ? group.message : "");
    }
  }
  return form.reportValidity();
}

/**
 * Create / edit an employee. `mode="hr"` exposes every field; `mode="self"`
 * only the fields employees may change on their own profile (PATCH /employees/me).
 */
export function EmployeeForm({
  employee,
  departments,
  jobTitles = [],
  managers,
  mode,
  onDone,
}: {
  employee?: EmployeeDetail;
  departments: Option[];
  jobTitles?: JobTitleOption[];
  managers: Option[];
  mode: "hr" | "self";
  onDone?: () => void;
}) {
  const router = useRouter();
  const { busy, error, submit } = useApiForm<{ id: string }>();
  const [skills, setSkills] = useState((employee?.skills ?? []).join(", "));
  const [deptId, setDeptId] = useState(employee?.departmentId ?? "");
  const titlesHere = jobTitles.filter((t) => t.departmentId === deptId);
  const skillList = skills.split(",").map((s) => s.trim()).filter(Boolean);
  // Browser autofill describes the person at the keyboard: right for your own profile, wrong when HR edits someone else.
  const self = mode === "self";
  const auto = (token: string) => (self ? token : "off");

  async function onSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const form = ev.currentTarget;
    const valid = checkGroups(form, [
      { fields: ["ecName", "ecRelationship", "ecPhone"], required: ["ecName", "ecPhone"], message: "Add a name and a phone number for the emergency contact" },
      { fields: ["bankName", "accountName", "accountNumber"], required: ["bankName", "accountName", "accountNumber"], message: "Fill in all bank details, or leave them all empty" },
    ]);
    if (!valid) return;

    const f = new FormData(form);
    const text = (k: string) => {
      const v = String(f.get(k) ?? "").trim();
      return v || undefined;
    };
    // The API stores these as flat columns (and keeps skills, location and work mode in `customFields`); empty
    // fields are left out rather than sent as blank strings.
    const prune = <T extends Record<string, unknown>>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== "")) as Partial<T>;
    const ecName = text("ecName");
    const bank = { bankName: text("bankName"), bankAccountName: text("accountName"), bankAccountNumber: text("accountNumber")?.replace(/\s/g, "") };
    const personal = prune({
      phone: text("phone"),
      dateOfBirth: text("dateOfBirth"),
      address: text("line1"),
      city: text("city"),
      country: text("country"),
      ...(ecName && { emergencyContactName: ecName, emergencyContactRelation: text("ecRelationship"), emergencyContactPhone: text("ecPhone") }),
      ...(bank.bankName && bank),
    });
    if (self) {
      await submit("api/v1/employees/me", { method: "PATCH", json: { ...personal, customFields: { skills: skillList } } }, { success: "Profile updated", onDone });
      return;
    }
    const salary = text("baseSalary");
    const body = prune({
      ...personal,
      firstName: text("firstName"),
      lastName: text("lastName"),
      email: text("email"),
      jobTitleId: text("jobTitleId"),
      hireDate: text("hireDate"),
      departmentId: text("departmentId"),
      managerId: text("managerId"),
      employmentType: text("employmentType"),
      baseSalary: salary ? Number(salary) : undefined,
      currency: text("salaryCurrency")?.toUpperCase(),
      customFields: { skills: skillList, location: text("location") ?? "", workMode: text("workMode") ?? "" },
    });
    if (employee) {
      // Email is fixed once an employee exists, and the API doesn't accept it on update.
      const patch = Object.fromEntries(Object.entries(body).filter(([key]) => key !== "email"));
      await submit(`api/v1/employees/${employee.id}`, { method: "PATCH", json: patch }, { success: "Employee updated", onDone });
    } else {
      await submit("api/v1/employees", { method: "POST", json: body }, { success: "Employee added", onDone: (created) => router.push(`/people/${created.id}`) });
    }
  }

  const e = employee;
  const section = "font-headline text-headline text-on-surface mt-md first:mt-0";
  return (
    <form
      onSubmit={onSubmit}
      // A group error clears as soon as the person starts fixing it.
      onInput={(ev) => (ev.target as HTMLInputElement).setCustomValidity?.("")}
      className="flex flex-col gap-md"
    >
      {self && (
        <p className="flex items-start gap-xs rounded-lg bg-surface-container-low px-sm py-xs font-footnote text-footnote text-on-surface-variant">
          <span className="material-symbols-outlined text-[18px]">info</span>
          Your name, job, department and pay are managed by HR. Ask them if something there is wrong.
        </p>
      )}
      {mode === "hr" && (
        <>
          <h3 className={section}>Role</h3>
          <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
            <Field label="First name"><input name="firstName" required autoComplete="off" defaultValue={e?.firstName} className={inputClass} /></Field>
            <Field label="Last name"><input name="lastName" required autoComplete="off" defaultValue={e?.lastName} className={inputClass} /></Field>
            <Field label="Work email"><input name="email" type="email" required autoComplete="off" defaultValue={e?.email} className={inputClass} /></Field>
            <Field label="Department" hint={departments.length ? undefined : "Create departments first in Settings → Organization structure."}>
              <select name="departmentId" required value={deptId} onChange={(ev) => setDeptId(ev.target.value)} className={inputClass}>
                <option value="">Select a department</option>
                {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </Field>
            <Field label="Job title" hint={deptId && !titlesHere.length ? "No job titles in this department yet. Add one in Settings → Organization structure." : undefined}>
              <select name="jobTitleId" required defaultValue={e?.jobTitleId ?? ""} key={deptId} disabled={!deptId} className={inputClass}>
                <option value="">{deptId ? "Select a job title" : "Choose a department first"}</option>
                {titlesHere.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </Field>
            <Field label="Manager">
              <select name="managerId" defaultValue={e?.managerId ?? ""} className={inputClass}>
                <option value="">No manager</option>
                {managers.filter((m) => m.id !== e?.id).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </Field>
            <Field label="Hire date"><input name="hireDate" type="date" required defaultValue={e?.hireDate?.slice(0, 10) ?? today()} className={inputClass} /></Field>
            <Field label="Employment type">
              <select name="employmentType" defaultValue={e?.employmentType ?? "FULL_TIME"} className={inputClass}>
                <option value="FULL_TIME">Full-time</option>
                <option value="PART_TIME">Part-time</option>
                <option value="CONTRACT">Contract</option>
                <option value="INTERNSHIP">Intern</option>
                <option value="TEMPORARY">Temporary</option>
                <option value="PROBATION">Probation</option>
              </select>
            </Field>
            <Field label="Work mode">
              <select name="workMode" defaultValue={e?.workMode ?? "ON_SITE"} className={inputClass}>
                <option value="ON_SITE">On-site</option>
                <option value="HYBRID">Hybrid</option>
                <option value="REMOTE">Remote</option>
              </select>
            </Field>
            <Field label="Location"><input name="location" autoComplete="off" defaultValue={e?.location ?? ""} placeholder="e.g. Lagos" className={inputClass} /></Field>
            <div className="grid grid-cols-[1fr_6rem] gap-sm">
              <Field label="Annual base salary"><input name="baseSalary" type="number" required min={0} step="0.01" inputMode="decimal" defaultValue={e?.baseSalary ?? ""} className={inputClass} /></Field>
              <Field label="Currency">
                <input name="salaryCurrency" maxLength={3} pattern="[A-Za-z]{3}" title="Three-letter currency code, e.g. NGN" autoComplete="off" defaultValue={e?.salaryCurrency ?? "NGN"} className={`${inputClass} uppercase`} />
              </Field>
            </div>
          </div>
        </>
      )}

      <h3 className={section}>Personal</h3>
      <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
        <Field label="Phone">
          <input name="phone" type="tel" inputMode="tel" autoComplete={auto("tel")} pattern={PHONE} title="Digits, spaces and + ( ) - only, e.g. +234 800 000 0000" placeholder="+234 800 000 0000" defaultValue={e?.phone ?? ""} className={inputClass} />
        </Field>
        <Field label="Date of birth">
          <input name="dateOfBirth" type="date" min="1900-01-01" max={today()} autoComplete={auto("bday")} defaultValue={e?.dateOfBirth?.slice(0, 10) ?? ""} className={inputClass} />
        </Field>
        <Field label="Address" className="sm:col-span-2">
          <input name="line1" autoComplete={auto("address-line1")} placeholder="Street and number" defaultValue={e?.address?.line1 ?? ""} className={inputClass} />
        </Field>
        <Field label="City"><input name="city" autoComplete={auto("address-level2")} defaultValue={e?.address?.city ?? ""} className={inputClass} /></Field>
        <Field label="Country"><input name="country" autoComplete={auto("country-name")} defaultValue={e?.address?.country ?? ""} className={inputClass} /></Field>
        <Field label="Skills" hint="Separate with commas" className="sm:col-span-2">
          <input value={skills} onChange={(ev) => setSkills(ev.target.value)} autoComplete="off" placeholder="e.g. React, Figma, Public speaking" className={inputClass} />
        </Field>
        {skillList.length > 0 && (
          <ul aria-label="Skills preview" className="-mt-xs flex flex-wrap gap-xs sm:col-span-2">
            {skillList.map((s, i) => (
              <li key={`${s}-${i}`} className="rounded-full bg-primary-fixed/60 px-sm py-0.5 font-footnote text-[12px] text-on-primary-fixed">{s}</li>
            ))}
          </ul>
        )}
      </div>

      <h3 className={section}>Emergency contact</h3>
      <div className="grid grid-cols-1 gap-md sm:grid-cols-3">
        <Field label="Name"><input name="ecName" autoComplete="off" defaultValue={e?.emergencyContact?.name ?? ""} className={inputClass} /></Field>
        <Field label="Relationship"><input name="ecRelationship" autoComplete="off" placeholder="e.g. Spouse" defaultValue={e?.emergencyContact?.relationship ?? ""} className={inputClass} /></Field>
        <Field label="Their phone">
          <input name="ecPhone" type="tel" inputMode="tel" autoComplete="off" pattern={PHONE} title="Digits, spaces and + ( ) - only" defaultValue={e?.emergencyContact?.phone ?? ""} className={inputClass} />
        </Field>
      </div>

      <h3 className={section}>Bank details</h3>
      <div className="grid grid-cols-1 gap-md sm:grid-cols-3">
        <Field label="Bank"><input name="bankName" autoComplete="off" defaultValue={e?.bankDetails?.bankName ?? ""} className={inputClass} /></Field>
        <Field label="Account name"><input name="accountName" autoComplete="off" defaultValue={e?.bankDetails?.accountName ?? ""} className={inputClass} /></Field>
        <Field label="Account number">
          <input name="accountNumber" inputMode="numeric" autoComplete="off" pattern="[0-9 ]{6,24}" title="Digits only" defaultValue={e?.bankDetails?.accountNumber ?? ""} className={`${inputClass} tabular-nums`} />
        </Field>
      </div>

      <FormError message={error} />
      {/* Pinned to the very bottom of the dialog. Sticky stops at the scroll container's padding edge, so the
          negative offset and margin reach past the dialog's own bottom padding instead of leaving a gap. */}
      <div className="sticky -bottom-[max(var(--spacing-md),env(safe-area-inset-bottom))] -mx-lg -mb-[max(var(--spacing-md),env(safe-area-inset-bottom))] flex justify-end gap-sm border-t border-outline-variant/40 bg-surface-container-lowest px-lg pt-sm pb-[max(var(--spacing-md),env(safe-area-inset-bottom))]">
        {onDone && (
          <button type="button" onClick={onDone} className={secondaryButton}>
            Cancel
          </button>
        )}
        <button type="submit" disabled={busy} className={primaryButton}>
          {busy && <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>}
          {employee ? "Save changes" : "Add employee"}
        </button>
      </div>
    </form>
  );
}
