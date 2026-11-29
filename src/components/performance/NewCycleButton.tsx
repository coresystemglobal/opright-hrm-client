"use client";

import { useState } from "react";
import { useApiForm } from "@/components/ui/useApiForm";
import { Dialog, Field, FormError } from "@/components/ui/Dialog";
import { inputClass, primaryButton, secondaryButton } from "@/components/ui/kit";

const isoIn = (days: number) => new Date(Date.now() + days * 864e5).toISOString().slice(0, 10);
const DEFAULTS = "Job knowledge, Quality of work, Communication, Collaboration, Ownership";

export function NewCycleButton() {
  const [open, setOpen] = useState(false);
  const { busy, error, submit } = useApiForm();
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={primaryButton}>
        <span className="material-symbols-outlined">add</span>
        Create Cycle
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title="New review cycle">
        <form
          className="flex flex-col gap-md"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const v = (k: string) => String(f.get(k) || "") || undefined;
            submit(
              "api/v1/performance/cycles",
              {
                json: {
                  name: v("name"),
                  type: v("type"),
                  startDate: v("startDate"),
                  endDate: v("endDate"),
                  selfReviewDue: v("selfReviewDue"),
                  managerReviewDue: v("managerReviewDue"),
                  competencies: String(f.get("competencies")).split(",").map((c) => c.trim()).filter(Boolean),
                },
              },
              { success: "Draft cycle created. Launch it when you're ready.", onDone: () => setOpen(false) },
            );
          }}
        >
          <Field label="Name"><input name="name" required minLength={3} placeholder={`H1 ${new Date().getFullYear() + 1} Performance Review`} className={inputClass} /></Field>
          <Field label="Type">
            <select name="type" defaultValue="ANNUAL" className={inputClass}>
              <option value="ANNUAL">Annual</option>
              <option value="QUARTERLY">Quarterly</option>
              <option value="PROBATION">Probation</option>
              <option value="PROJECT">Project</option>
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-md">
            <Field label="Starts"><input name="startDate" type="date" required defaultValue={isoIn(0)} className={inputClass} /></Field>
            <Field label="Ends"><input name="endDate" type="date" required defaultValue={isoIn(30)} className={inputClass} /></Field>
            <Field label="Self reviews due"><input name="selfReviewDue" type="date" defaultValue={isoIn(14)} className={inputClass} /></Field>
            <Field label="Manager reviews due"><input name="managerReviewDue" type="date" defaultValue={isoIn(28)} className={inputClass} /></Field>
          </div>
          <Field label="Competencies" hint="Rated 1–5 in every review. Separate with commas.">
            <textarea name="competencies" rows={2} defaultValue={DEFAULTS} className={inputClass} />
          </Field>
          <FormError message={error} />
          <div className="flex justify-end gap-sm">
            <button type="button" onClick={() => setOpen(false)} className={secondaryButton}>Cancel</button>
            <button type="submit" disabled={busy} className={primaryButton}>Create draft</button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
