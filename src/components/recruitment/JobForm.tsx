"use client";

import { useRouter } from "next/navigation";
import type { Job } from "@/lib/types";
import { useApiForm } from "@/components/ui/useApiForm";
import { Field, FormError } from "@/components/ui/Dialog";
import { inputClass, primaryButton, secondaryButton } from "@/components/ui/kit";

/** Create or edit a job posting (POST/PATCH /jobs). Salaries go as decimal strings, as the API expects. */
export function JobForm({ job, departments, onDone }: { job?: Job; departments: string[]; onDone?: () => void }) {
  const router = useRouter();
  const { busy, error, submit } = useApiForm<Job>();
  const cf = (job?.customFields ?? {}) as { workMode?: string };

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim() || undefined;
    const body = {
      title: v("title"),
      description: v("description"),
      requirements: v("requirements"),
      departmentId: v("department"),
      jobType: v("jobType"),
      workMode: v("workMode"),
      experienceLevel: v("experienceLevel"),
      location: v("location"),
      salaryMin: v("salaryMin"),
      salaryMax: v("salaryMax"),
      salaryCurrency: v("salaryCurrency"),
    };
    if (job) submit(`api/v1/jobs/${job.id}`, { method: "PATCH", json: body }, { success: "Job saved", onDone });
    else submit("api/v1/jobs", { json: body }, { success: "Draft job created", onDone: (created) => router.push(`/recruitment/jobs/${created.id}`) });
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-md">
      <Field label="Job title"><input name="title" required defaultValue={job?.title} placeholder="Senior Frontend Developer" className={inputClass} /></Field>
      <div className="grid grid-cols-1 gap-md sm:grid-cols-2">
        <Field label="Department">
          <input name="department" list="job-departments" defaultValue={job?.department ?? ""} className={inputClass} />
          <datalist id="job-departments">
            {departments.map((d) => <option key={d} value={d} />)}
          </datalist>
        </Field>
        <Field label="Location"><input name="location" defaultValue={job?.location} placeholder="Lagos, NG" className={inputClass} /></Field>
        <Field label="Employment type">
          <select name="jobType" defaultValue={job?.employmentType ?? "FULL_TIME"} className={inputClass}>
            <option value="FULL_TIME">Full-time</option>
            <option value="PART_TIME">Part-time</option>
            <option value="CONTRACT">Contract</option>
            <option value="TEMPORARY">Temporary</option>
            <option value="INTERNSHIP">Internship</option>
          </select>
        </Field>
        <Field label="Work mode">
          <select name="workMode" defaultValue={cf.workMode ?? "ON_SITE"} className={inputClass}>
            <option value="ON_SITE">On-site</option>
            <option value="HYBRID">Hybrid</option>
            <option value="REMOTE">Remote</option>
          </select>
        </Field>
        <Field label="Experience level">
          <select name="experienceLevel" defaultValue={job?.experienceLevel ?? "MID_LEVEL"} className={inputClass}>
            <option value="ENTRY_LEVEL">Entry level</option>
            <option value="JUNIOR">Junior</option>
            <option value="MID_LEVEL">Mid level</option>
            <option value="SENIOR">Senior</option>
            <option value="LEAD">Lead</option>
            <option value="EXECUTIVE">Executive</option>
          </select>
        </Field>
        <div className="grid grid-cols-[1fr_1fr_5rem] gap-xs">
          <Field label="Salary min"><input name="salaryMin" inputMode="decimal" pattern="\d+(\.\d{1,2})?" defaultValue={job?.salaryMin ?? ""} className={inputClass} /></Field>
          <Field label="Salary max"><input name="salaryMax" inputMode="decimal" pattern="\d+(\.\d{1,2})?" defaultValue={job?.salaryMax ?? ""} className={inputClass} /></Field>
          <Field label="Cur."><input name="salaryCurrency" maxLength={3} defaultValue={job?.currency ?? "NGN"} className={`${inputClass} uppercase`} /></Field>
        </div>
      </div>
      <Field label="Description"><textarea name="description" required rows={6} defaultValue={job?.description} className={inputClass} /></Field>
      <Field label="Requirements"><textarea name="requirements" rows={4} defaultValue={job?.requirements} className={inputClass} /></Field>
      <FormError message={error} />
      <div className="flex justify-end gap-sm">
        {onDone && <button type="button" onClick={onDone} className={secondaryButton}>Cancel</button>}
        <button type="submit" disabled={busy} className={primaryButton}>{job ? "Save changes" : "Create draft"}</button>
      </div>
    </form>
  );
}
