"use client";

import { useState } from "react";
import type { Goal } from "@/lib/types";
import { useApiForm } from "@/components/ui/useApiForm";
import { Dialog, Field, FormError } from "@/components/ui/Dialog";
import { inputClass, primaryButton, secondaryButton } from "@/components/ui/kit";

type KR = { title: string; current: number; target: number; unit?: string };

export function NewGoalButton({ employeeId, label = "Add Goal" }: { employeeId?: string; label?: string }) {
  const [open, setOpen] = useState(false);
  const { busy, error, submit } = useApiForm();
  const [krs, setKrs] = useState<KR[]>([]);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={primaryButton}>
        <span className="material-symbols-outlined">add</span>
        {label}
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title="New goal">
        <form
          className="flex flex-col gap-md"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            submit(
              "api/v1/performance/goals",
              { json: { employeeId, title: f.get("title"), description: f.get("description") || undefined, category: f.get("category"), dueDate: f.get("dueDate") || undefined, keyResults: krs.filter((k) => k.title) } },
              { success: "Goal created", onDone: () => (setOpen(false), setKrs([])) },
            );
          }}
        >
          <Field label="Goal"><input name="title" required minLength={3} placeholder="e.g. Launch the new onboarding flow" className={inputClass} /></Field>
          <Field label="Description (optional)"><textarea name="description" rows={2} className={inputClass} /></Field>
          <div className="grid grid-cols-2 gap-md">
            <Field label="Category">
              <select name="category" defaultValue="individual" className={inputClass}>
                <option value="individual">Individual</option>
                <option value="team">Team</option>
                <option value="company">Company</option>
                <option value="development">Development</option>
              </select>
            </Field>
            <Field label="Due date"><input name="dueDate" type="date" className={inputClass} /></Field>
          </div>
          <div className="flex flex-col gap-xs">
            <span className="font-headline text-footnote text-on-surface">Key results (optional)</span>
            {krs.map((k, i) => (
              <div key={i} className="grid grid-cols-[1fr_5rem_5rem] gap-xs">
                <input value={k.title} placeholder="Measure" onChange={(e) => setKrs((l) => l.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))} className={inputClass} />
                <input type="number" value={k.current} aria-label="Current" onChange={(e) => setKrs((l) => l.map((x, j) => (j === i ? { ...x, current: Number(e.target.value) } : x)))} className={inputClass} />
                <input type="number" value={k.target} aria-label="Target" onChange={(e) => setKrs((l) => l.map((x, j) => (j === i ? { ...x, target: Number(e.target.value) } : x)))} className={inputClass} />
              </div>
            ))}
            <button type="button" onClick={() => setKrs((l) => [...l, { title: "", current: 0, target: 100 }])} className="flex items-center gap-xs self-start font-headline text-footnote text-primary hover:underline">
              <span className="material-symbols-outlined text-[18px]">add</span>Add key result (current / target)
            </button>
          </div>
          <FormError message={error} />
          <div className="flex justify-end gap-sm">
            <button type="button" onClick={() => setOpen(false)} className={secondaryButton}>Cancel</button>
            <button type="submit" disabled={busy} className={primaryButton}>Create goal</button>
          </div>
        </form>
      </Dialog>
    </>
  );
}

/** Quick update: move the progress slider or key-result values; status can be set explicitly. */
export function UpdateGoalButton({ goal }: { goal: Goal }) {
  const [open, setOpen] = useState(false);
  const { busy, error, submit } = useApiForm();
  const [progress, setProgress] = useState(goal.progress);
  const [krs, setKrs] = useState<KR[]>(goal.keyResults);
  const derived = krs.length ? Math.round((krs.reduce((s, k) => s + (k.target ? Math.min(1, Math.max(0, k.current / k.target)) : 0), 0) / krs.length) * 100) : progress;

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="flex items-center gap-xs font-headline text-footnote text-primary hover:underline">
        Quick Update <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title={goal.title}>
        <form
          className="flex flex-col gap-md"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const status = f.get("status") || undefined;
            submit(`api/v1/performance/goals/${goal.id}`, { method: "PATCH", json: krs.length ? { keyResults: krs, status } : { progress, status } }, { success: "Goal updated", onDone: () => setOpen(false) });
          }}
        >
          {krs.length ? (
            krs.map((k, i) => (
              <Field key={i} label={k.title} hint={`Target ${k.target}${k.unit ?? ""}`}>
                <input type="number" value={k.current} onChange={(e) => setKrs((l) => l.map((x, j) => (j === i ? { ...x, current: Number(e.target.value) } : x)))} className={inputClass} />
              </Field>
            ))
          ) : (
            <Field label={`Progress: ${progress}%`}>
              <input type="range" min={0} max={100} step={5} value={progress} onChange={(e) => setProgress(Number(e.target.value))} className="accent-[var(--color-primary-container)]" />
            </Field>
          )}
          <p className="font-footnote text-footnote text-on-surface-variant">Progress will be {derived}%{derived >= 100 ? " (marks the goal complete)" : ""}.</p>
          <Field label="Status">
            <select name="status" defaultValue="" className={inputClass}>
              <option value="">Set automatically</option>
              <option value="ON_TRACK">On track</option>
              <option value="AT_RISK">At risk</option>
              <option value="BEHIND">Behind</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </Field>
          <FormError message={error} />
          <div className="flex justify-end gap-sm">
            <button type="button" onClick={() => setOpen(false)} className={secondaryButton}>Cancel</button>
            <button type="submit" disabled={busy} className={primaryButton}>Save</button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
