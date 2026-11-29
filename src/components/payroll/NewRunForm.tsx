"use client";

import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";
import { useState } from "react";
import { api } from "@/lib/api";
import { Field, FormError } from "@/components/ui/Dialog";
import { inputClass, primaryButton } from "@/components/ui/kit";

/** Starts a draft payroll run; defaults to the most recent full month without a run. */
export function NewRunForm({ defaultStart, defaultEnd }: { defaultStart: string; defaultEnd: string }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const toast = useToast();

  async function create(month: number, year: number) {
    setBusy(true);
    setError(null);
    try {
      const run = await api<{ id: string }>("api/v1/payroll/runs", { method: "POST", json: { month, year } });
      try {
        await api(`api/v1/payroll/runs/${run.id}/process`, { method: "POST", json: {} });
      } catch (e) {
        // Don't leave an empty run behind that blocks this month.
        await api(`api/v1/payroll/runs/${run.id}/cancel`, { method: "POST", json: {} }).catch(() => undefined);
        throw e;
      }
      toast("Draft run calculated", "success");
      router.push(`/payroll?run=${run.id}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }
  return (
    <form
      className="flex flex-col gap-md"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const start = String(f.get("periodStart"));
        // The API runs payroll per calendar month and calculates it as a second step; the end date, pay date and notes
        // have no home there yet.
        create(Number(start.slice(5, 7)), Number(start.slice(0, 4)));
      }}
    >
      <div className="grid grid-cols-1 gap-md sm:grid-cols-3">
        <Field label="Period start"><input name="periodStart" type="date" required defaultValue={defaultStart} className={inputClass} /></Field>
        <Field label="Period end"><input name="periodEnd" type="date" required defaultValue={defaultEnd} className={inputClass} /></Field>
        <Field label="Pay date" hint="Defaults to your configured pay day"><input name="payDate" type="date" className={inputClass} /></Field>
      </div>
      <Field label="Notes (optional)"><input name="notes" className={inputClass} /></Field>
      <FormError message={error} />
      <div className="flex justify-end">
        <button type="submit" disabled={busy} className={primaryButton}>
          {busy ? <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span> : <span className="material-symbols-outlined">calculate</span>}
          Calculate payroll
        </button>
      </div>
    </form>
  );
}
