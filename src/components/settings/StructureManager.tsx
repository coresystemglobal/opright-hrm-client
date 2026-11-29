"use client";

import { useState } from "react";
import { useApiForm } from "@/components/ui/useApiForm";
import { ActionButton } from "@/components/ui/ActionButton";
import { Field, FormError } from "@/components/ui/Dialog";
import { Card, EmptyState, ghostButton, inputClass, primaryButton } from "@/components/ui/kit";

export type DepartmentRow = { id: string; name: string; code: string; employeeCount: number };
export type JobTitleRow = { id: string; name: string; code: string; departmentId: string; departmentName: string | null; isActive: boolean };

const codeFrom = (name: string) => name.toUpperCase().replace(/[^A-Z0-9]+/g, "").slice(0, 6);

/** Departments and job titles: what an employee must be filed under before they can be added. */
export function StructureManager({ departments, jobTitles }: { departments: DepartmentRow[]; jobTitles: JobTitleRow[] }) {
  const dept = useApiForm();
  const title = useApiForm();
  const [deptName, setDeptName] = useState("");
  const [deptCode, setDeptCode] = useState("");
  const [titleName, setTitleName] = useState("");
  const [titleCode, setTitleCode] = useState("");
  const [titleDept, setTitleDept] = useState("");

  return (
    <div className="grid grid-cols-1 gap-lg lg:grid-cols-2">
      <Card title="Departments">
        <form
          className="grid grid-cols-[1fr_6rem_auto] items-end gap-sm border-b border-outline-variant/40 p-md"
          onSubmit={(e) => {
            e.preventDefault();
            dept.submit("api/v1/departments", { json: { name: deptName.trim(), code: (deptCode || codeFrom(deptName)).toUpperCase() } }, { success: "Department added", onDone: () => (setDeptName(""), setDeptCode("")) });
          }}
        >
          <Field label="Name"><input value={deptName} onChange={(e) => setDeptName(e.target.value)} required minLength={2} placeholder="e.g. Engineering" className={inputClass} /></Field>
          <Field label="Code"><input value={deptCode} onChange={(e) => setDeptCode(e.target.value.toUpperCase())} placeholder={codeFrom(deptName) || "ENG"} maxLength={10} className={`${inputClass} uppercase`} /></Field>
          <button type="submit" disabled={dept.busy} className={primaryButton}>Add</button>
          <div className="col-span-3"><FormError message={dept.error} /></div>
        </form>
        {departments.length ? (
          <ul className="divide-y divide-outline-variant/40">
            {departments.map((d) => (
              <li key={d.id} className="flex items-center gap-md px-md py-sm">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-headline text-footnote text-on-surface">{d.name}</p>
                  <p className="font-footnote text-[12px] text-on-surface-variant">{d.code} · {d.employeeCount} {d.employeeCount === 1 ? "person" : "people"}</p>
                </div>
                <ActionButton path={`api/v1/departments/${d.id}`} method="DELETE" confirm={`Remove ${d.name}?`} success="Department removed" disabled={d.employeeCount > 0} className={`${ghostButton} text-error disabled:opacity-40`}>
                  Remove
                </ActionButton>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon="account_tree" title="No departments yet" body="Add your first department above." />
        )}
      </Card>

      <Card title="Job titles">
        <form
          className="grid grid-cols-1 items-end gap-sm border-b border-outline-variant/40 p-md sm:grid-cols-[1fr_6rem_1fr_auto]"
          onSubmit={(e) => {
            e.preventDefault();
            title.submit("api/v1/job-titles", { json: { name: titleName.trim(), code: (titleCode || codeFrom(titleName)).toUpperCase(), departmentId: titleDept } }, { success: "Job title added", onDone: () => (setTitleName(""), setTitleCode("")) });
          }}
        >
          <Field label="Title"><input value={titleName} onChange={(e) => setTitleName(e.target.value)} required minLength={2} placeholder="e.g. Software Engineer" className={inputClass} /></Field>
          <Field label="Code"><input value={titleCode} onChange={(e) => setTitleCode(e.target.value.toUpperCase())} placeholder={codeFrom(titleName) || "SWE"} maxLength={10} className={`${inputClass} uppercase`} /></Field>
          <Field label="Department">
            <select value={titleDept} onChange={(e) => setTitleDept(e.target.value)} required className={inputClass}>
              <option value="">{departments.length ? "Select…" : "Add a department first"}</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </Field>
          <button type="submit" disabled={title.busy || !departments.length} className={primaryButton}>Add</button>
          <div className="col-span-full"><FormError message={title.error} /></div>
        </form>
        {jobTitles.length ? (
          <ul className="divide-y divide-outline-variant/40">
            {jobTitles.map((t) => (
              <li key={t.id} className={`flex items-center gap-md px-md py-sm ${t.isActive ? "" : "opacity-50"}`}>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-headline text-footnote text-on-surface">{t.name}</p>
                  <p className="font-footnote text-[12px] text-on-surface-variant">{t.code} · {t.departmentName ?? "—"}{t.isActive ? "" : " · archived"}</p>
                </div>
                <ActionButton path={`api/v1/job-titles/${t.id}`} method="PATCH" body={{ isActive: !t.isActive }} success={t.isActive ? "Job title archived" : "Job title restored"} className={ghostButton}>
                  {t.isActive ? "Archive" : "Restore"}
                </ActionButton>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon="badge" title="No job titles yet" body="Job titles belong to a department." />
        )}
      </Card>
    </div>
  );
}
