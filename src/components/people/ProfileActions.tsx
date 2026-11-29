"use client";

import { useState } from "react";
import type { EmployeeDetail } from "@/lib/types";
import { Dialog, Field, FormError } from "@/components/ui/Dialog";
import { EmployeeForm } from "./EmployeeForm";
import { useApiForm } from "@/components/ui/useApiForm";
import { inputClass, primaryButton, secondaryButton } from "@/components/ui/kit";

type Option = { id: string; name: string };

export function ProfileActions({ employee, canHr, isSelf, departments, jobTitles, managers }: { employee: EmployeeDetail; canHr: boolean; isSelf: boolean; jobTitles: { id: string; name: string; departmentId: string }[]; departments: Option[]; managers: Option[] }) {
  const [dialog, setDialog] = useState<null | "edit" | "access" | "terminate">(null);
  const close = () => setDialog(null);
  const access = useApiForm();
  const terminate = useApiForm();

  if (!canHr && !isSelf) {
    return (
      <a href={`mailto:${employee.email}`} className={secondaryButton}>
        <span className="material-symbols-outlined text-[20px]">mail</span>
        Message
      </a>
    );
  }

  return (
    <div className="flex flex-wrap gap-sm">
      {!isSelf && (
        <a href={`mailto:${employee.email}`} className={secondaryButton}>
          <span className="material-symbols-outlined text-[20px]">mail</span>
          Message
        </a>
      )}
      {employee.status !== "TERMINATED" && (
        <button type="button" onClick={() => setDialog("edit")} className={primaryButton}>
          <span className="material-symbols-outlined text-[20px]">edit</span>
          {isSelf && !canHr ? "Edit my details" : "Edit Profile"}
        </button>
      )}
      {canHr && !employee.userId && employee.status !== "TERMINATED" && (
        <button type="button" onClick={() => setDialog("access")} className={secondaryButton}>
          <span className="material-symbols-outlined text-[20px]">key</span>
          Give access
        </button>
      )}
      {canHr && !isSelf && employee.status !== "TERMINATED" && (
        <button type="button" onClick={() => setDialog("terminate")} className="inline-flex items-center gap-xs rounded-lg px-sm py-2 font-headline text-footnote text-error hover:bg-error-container/40">
          <span className="material-symbols-outlined text-[20px]">person_remove</span>
          Offboard
        </button>
      )}

      <Dialog open={dialog === "edit"} onClose={close} title={isSelf && !canHr ? "Edit my details" : `Edit ${employee.firstName}'s profile`} wide>
        <EmployeeForm employee={employee} departments={departments} jobTitles={jobTitles} managers={managers} mode={canHr ? "hr" : "self"} onDone={close} />
      </Dialog>

      <Dialog open={dialog === "access"} onClose={close} title="Give access to Opright HRM">
        <form
          className="flex flex-col gap-md"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            access.submit(`api/v1/employees/${employee.id}/account`, { json: { password: f.get("password"), role: f.get("role") } }, { success: `${employee.firstName} can now sign in`, onDone: close });
          }}
        >
          <p className="font-body text-body text-on-surface-variant">
            {employee.firstName} will sign in with <strong>{employee.email}</strong> and this temporary password. Share it securely; they can change it with &ldquo;Forgot password&rdquo;.
          </p>
          <Field label="Temporary password" hint="8+ characters with upper & lower case, a number and a symbol">
            <input name="password" type="text" required minLength={8} autoComplete="off" className={inputClass} />
          </Field>
          <Field label="Role">
            <select name="role" defaultValue="EMPLOYEE" className={inputClass}>
              <option value="EMPLOYEE">Employee</option>
              <option value="MANAGER">Manager</option>
              <option value="HR_MANAGER">HR manager</option>
              <option value="HR_OFFICER">HR officer</option>
              <option value="FINANCE">Finance</option>
              <option value="RECRUITER">Recruiter</option>
              <option value="HIRING_MANAGER">Hiring manager</option>
              <option value="ADMIN">Admin</option>
            </select>
          </Field>
          <FormError message={access.error} />
          <div className="flex justify-end gap-sm">
            <button type="button" onClick={close} className={secondaryButton}>Cancel</button>
            <button type="submit" disabled={access.busy} className={primaryButton}>Create login</button>
          </div>
        </form>
      </Dialog>

      <Dialog open={dialog === "terminate"} onClose={close} title={`Offboard ${employee.firstName}`}>
        <form
          className="flex flex-col gap-md"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            terminate.submit(`api/v1/employees/${employee.id}/terminate`, { json: { terminationDate: f.get("terminationDate"), reason: f.get("reason") || undefined } }, { success: "Employee offboarded", onDone: close });
          }}
        >
          <p className="font-body text-body text-on-surface-variant">Their login is disabled immediately and anyone reporting to them moves to their manager. Payroll includes them up to the last working day.</p>
          <Field label="Last working day">
            <input name="terminationDate" type="date" required defaultValue={new Date().toISOString().slice(0, 10)} className={inputClass} />
          </Field>
          <Field label="Reason (optional)">
            <textarea name="reason" rows={3} className={inputClass} />
          </Field>
          <FormError message={terminate.error} />
          <div className="flex justify-end gap-sm">
            <button type="button" onClick={close} className={secondaryButton}>Cancel</button>
            <button type="submit" disabled={terminate.busy} className="inline-flex items-center gap-sm rounded-lg bg-error px-md py-2 font-headline text-headline text-on-error hover:opacity-90 disabled:opacity-60">
              Offboard
            </button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}
