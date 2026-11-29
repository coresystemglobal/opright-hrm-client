"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useToast } from "@/components/ui/Toast";
import type { PayComponent, PayrollConfig } from "@/lib/types";
import { Field, FormError } from "@/components/ui/Dialog";
import { inputClass, primaryButton, secondaryButton } from "@/components/ui/kit";

const blankComponent = (type: PayComponent["type"]): PayComponent => ({ code: "", name: "", type, calc: "PERCENT_OF_BASE", value: 0 });;

/** Extra earning and deduction components. Statutory items (PAYE, pension, NHF, NSITF) are calculated by the engine. */
export function PayrollSettingsForm({ config }: { config: PayrollConfig }) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [components, setComponents] = useState<PayComponent[]>(config.components);
  const [removed, setRemoved] = useState<string[]>([]);

  const update = (i: number, patch: Partial<PayComponent>) => setComponents((list) => list.map((c, j) => (j === i ? { ...c, ...patch } : c)));
  const remove = (i: number) => {
    const id = components[i]?.id;
    if (id) setRemoved((r) => [...r, id]);
    setComponents((list) => list.filter((_, j) => j !== i));
  };

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const failures: string[] = [];
      for (const c of components) {
        if (!c.code || !c.name) continue;
        const value = Number(c.value || 0);
        const calcMethod = c.calc === "FIXED" ? "FIXED" : "PERCENTAGE";
        try {
          if (c.id) await api(`api/v1/payroll/components/${c.id}`, { method: "PATCH", json: { name: c.name, calcMethod, value } });
          else await api("api/v1/payroll/components", { method: "POST", json: { name: c.name, code: c.code.toUpperCase().replace(/[^A-Z0-9_]/g, "_"), type: c.type, calcMethod, value } });
        } catch (err) {
          failures.push(`${c.name}: ${(err as Error).message}`);
        }
      }
      // A component can be switched off but not deleted (past payslips reference it), so removing one deactivates it.
      for (const id of removed) {
        await api(`api/v1/payroll/components/${id}`, { method: "PATCH", json: { isActive: false } }).catch((err) => failures.push((err as Error).message));
      }
      if (failures.length) {
        setError(failures.join(" · "));
        return;
      }
      setRemoved([]);
      toast("Payroll components saved. They apply from the next payroll calculation.", "success");
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const list = (type: PayComponent["type"]) => (
    <div className="flex flex-col gap-sm">
      {components.map((c, i) =>
        c.type !== type ? null : (
          <div key={i} className="grid grid-cols-2 items-end gap-sm rounded-lg bg-surface-container-low p-sm md:grid-cols-[1fr_7rem_9rem_6rem_auto]">
            <Field label="Name"><input value={c.name} onChange={(e) => update(i, { name: e.target.value, code: c.code || e.target.value.toUpperCase().replace(/[^A-Z0-9]+/g, "_").slice(0, 20) })} required className={inputClass} /></Field>
            <Field label="Code"><input value={c.code} onChange={(e) => update(i, { code: e.target.value.toUpperCase() })} required readOnly={Boolean(c.id)} pattern="[A-Z0-9_]+" className={`${inputClass} uppercase`} /></Field>
            <Field label="Calculation">
              <select value={c.calc} onChange={(e) => update(i, { calc: e.target.value as PayComponent["calc"] })} className={inputClass}>
                <option value="PERCENT_OF_BASE">% of base</option>
                <option value="FIXED">Fixed amount</option>
              </select>
            </Field>
            <Field label={c.calc === "FIXED" ? "Amount" : "Percent"}><input type="number" min={0} step="0.01" value={c.value} onChange={(e) => update(i, { value: Number(e.target.value) })} className={inputClass} /></Field>
            <button type="button" onClick={() => remove(i)} aria-label={`Remove ${c.name || "component"}`} className="mb-1 rounded-full p-1 text-on-surface-variant hover:bg-error-container/40 hover:text-error">
              <span className="material-symbols-outlined">delete</span>
            </button>
          </div>
        ),
      )}
      <button type="button" onClick={() => setComponents((l) => [...l, blankComponent(type)])} className="flex items-center gap-xs self-start font-headline text-footnote text-primary hover:underline">
        <span className="material-symbols-outlined text-[18px]">add</span>
        Add {type === "EARNING" ? "earning" : "deduction"}
      </button>
    </div>
  );

  return (
    <form onSubmit={save} className="flex flex-col gap-lg">
      <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg card-shadow">
        <h2 className="mb-xs flex items-center gap-xs font-title-3 text-title-3 text-on-surface"><span className="material-symbols-outlined text-primary">gavel</span>Statutory deductions</h2>
        <p className="font-footnote text-footnote text-on-surface-variant">
          PAYE income tax, employee pension, National Housing Fund and NSITF follow Nigerian statutory rules and are calculated automatically for every payslip. They cannot be edited here. Payroll runs monthly, in {config.currency}.
        </p>
      </section>

      <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg card-shadow">
        <h2 className="mb-xs flex items-center gap-xs font-title-3 text-title-3 text-on-surface"><span className="material-symbols-outlined text-primary">account_tree</span>Payroll Components</h2>
        <p className="mb-md font-footnote text-footnote text-on-surface-variant">Basic salary and the statutory deductions are added automatically. Anything added here is applied to every employee on the next calculation.</p>
        <h3 className="mb-sm font-footnote text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant">Earnings</h3>
        {list("EARNING")}
        <h3 className="mb-sm mt-lg font-footnote text-[11px] font-semibold uppercase tracking-wide text-on-surface-variant">Deductions</h3>
        {list("DEDUCTION")}
      </section>

      <FormError message={error} />
      <div className="sticky bottom-0 flex justify-end gap-sm rounded-xl border border-outline-variant/50 bg-surface-container-lowest/90 p-sm backdrop-blur">
        <button type="button" onClick={() => window.location.reload()} className={secondaryButton}>Discard changes</button>
        <button type="submit" disabled={busy} className={primaryButton}>
          {busy && <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span>}
          Save settings
        </button>
      </div>
    </form>
  );
}
