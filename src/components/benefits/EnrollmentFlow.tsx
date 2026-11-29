"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { BenefitPlan } from "@/lib/types";
import { api } from "@/lib/api";
import { fmtMoney, titleCase } from "@/lib/format";
import { useToast } from "@/components/ui/Toast";
import { FormError } from "@/components/ui/Dialog";
import { inputClass } from "@/components/ui/kit";

type Dependent = { name: string; relationship: string; dateOfBirth?: string };

/** Pick a plan → pick a coverage tier (the three cards) → add dependents → confirm. */
export function EnrollmentFlow({ plans, initialPlanId }: { plans: BenefitPlan[]; initialPlanId?: string }) {
  const router = useRouter();
  const toast = useToast();
  const open = plans.filter((p) => p.enrollmentOpen);
  const [planId, setPlanId] = useState(initialPlanId && open.some((p) => p.id === initialPlanId) ? initialPlanId : open[0]?.id);
  const plan = open.find((p) => p.id === planId);
  const [level, setLevel] = useState(plan?.myEnrollment?.coverageLevel ?? plan?.coverageOptions[0]?.level ?? "EMPLOYEE_ONLY");
  const [dependents, setDependents] = useState<Dependent[]>(plan?.myEnrollment?.dependents ?? []);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!plan) return <p className="text-on-surface-variant">No plans are open for enrollment right now.</p>;
  const option = plan.coverageOptions.find((o) => o.level === level) ?? plan.coverageOptions[0];
  const needsDependents = level !== "EMPLOYEE_ONLY";

  async function confirm() {
    setBusy(true);
    setError(null);
    try {
      await api("api/v1/benefits/enrollments", { method: "POST", json: { planId: plan!.id, coverageLevel: level, dependents: needsDependents ? dependents.filter((d) => d.name.trim()) : [] } });
      toast(`Enrollment in ${plan!.name} sent to HR for confirmation.`, "success");
      router.push("/benefits");
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-lg pb-24">
      {open.length > 1 && (
        <div className="flex flex-wrap gap-xs" role="tablist" aria-label="Plans">
          {open.map((p) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={p.id === planId}
              onClick={() => {
                setPlanId(p.id);
                setLevel(p.myEnrollment?.coverageLevel ?? p.coverageOptions[0]?.level);
                setDependents(p.myEnrollment?.dependents ?? []);
              }}
              className={`rounded-full px-md py-1.5 font-headline text-footnote ${p.id === planId ? "bg-primary-container text-on-primary-container" : "bg-surface-container-high text-on-surface-variant"}`}
            >
              {p.name}
            </button>
          ))}
        </div>
      )}

      <div>
        <h1 className="font-title-1 text-title-1 text-on-surface">Select {titleCase(plan.category)} coverage</h1>
        <p className="font-body text-body text-on-surface-variant">{plan.description ?? `${plan.name}${plan.provider ? ` by ${plan.provider}` : ""}.`}</p>
      </div>

      <div className="grid grid-cols-1 gap-md md:grid-cols-3" role="radiogroup" aria-label="Coverage level">
        {plan.coverageOptions.map((o) => {
          const active = o.level === level;
          return (
            <button
              key={o.level}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setLevel(o.level)}
              className={`relative flex flex-col rounded-xl border p-md text-left transition-all ${active ? "border-2 border-primary-container bg-primary-fixed/30 shadow-level-2" : "border-outline-variant bg-surface-container-lowest hover:border-outline"}`}
            >
              {plan.myEnrollment?.coverageLevel === o.level && <span className="absolute right-sm top-sm rounded-full bg-primary-container px-sm font-footnote text-[11px] font-semibold text-on-primary-container">Current plan</span>}
              <span className="font-headline text-headline text-on-surface">{titleCase(o.level)}</span>
              <span className="mb-md font-title-1 text-title-1 text-on-surface">
                {fmtMoney(o.employeeCost)}
                <span className="font-body text-footnote text-on-surface-variant"> /period</span>
              </span>
              <span className="font-footnote text-footnote text-on-surface-variant">Employer contributes {fmtMoney(o.employerCost)}</span>
              <span className={`mt-md rounded-lg py-1.5 text-center font-headline text-footnote ${active ? "bg-primary-container text-on-primary-container" : "bg-surface-container-high text-primary"}`}>
                {active ? "✓ Selected" : `Select ${titleCase(o.level).split(" ")[0]}`}
              </span>
            </button>
          );
        })}
      </div>

      {needsDependents && (
        <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md">
          <div className="mb-sm flex items-center justify-between">
            <h2 className="flex items-center gap-xs font-headline text-headline text-on-surface"><span className="material-symbols-outlined text-primary">family_restroom</span>Dependents</h2>
            <button type="button" onClick={() => setDependents((d) => [...d, { name: "", relationship: level === "EMPLOYEE_CHILDREN" ? "CHILD" : "SPOUSE" }])} className="flex items-center gap-xs font-headline text-footnote text-primary">
              <span className="material-symbols-outlined text-[18px]">add</span>Add
            </button>
          </div>
          <ul className="flex flex-col gap-sm">
            {dependents.map((d, i) => (
              <li key={i} className="grid grid-cols-[1fr_9rem_9rem_auto] gap-xs">
                <input value={d.name} placeholder="Full name" aria-label="Dependent name" onChange={(e) => setDependents((l) => l.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} className={inputClass} />
                <select value={d.relationship} aria-label="Relationship" onChange={(e) => setDependents((l) => l.map((x, j) => (j === i ? { ...x, relationship: e.target.value } : x)))} className={inputClass}>
                  {["SPOUSE", "PARTNER", "CHILD", "OTHER"].map((r) => <option key={r} value={r}>{titleCase(r)}</option>)}
                </select>
                <input type="date" value={d.dateOfBirth ?? ""} aria-label="Date of birth" onChange={(e) => setDependents((l) => l.map((x, j) => (j === i ? { ...x, dateOfBirth: e.target.value || undefined } : x)))} className={inputClass} />
                <button type="button" onClick={() => setDependents((l) => l.filter((_, j) => j !== i))} aria-label="Remove" className="rounded-full p-1 text-on-surface-variant hover:text-error"><span className="material-symbols-outlined">close</span></button>
              </li>
            ))}
            {!dependents.length && <li className="font-footnote text-footnote text-on-surface-variant">Add the people this coverage should include.</li>}
          </ul>
        </section>
      )}

      <FormError message={error} />
      <footer className="fixed inset-x-0 bottom-0 z-40 border-t border-outline-variant/50 bg-surface-container-lowest/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-md px-margin-mobile py-sm md:px-margin-desktop">
          <a href="/benefits" className="font-headline text-footnote text-on-surface-variant hover:text-on-surface">Cancel</a>
          <div className="flex items-center gap-lg">
            <div className="text-right">
              <p className="font-footnote text-[12px] text-on-surface-variant">Your cost</p>
              <p className="font-title-3 text-title-3 text-on-surface">{fmtMoney(option?.employeeCost ?? 0)}<span className="font-body text-footnote text-on-surface-variant">/period</span></p>
            </div>
            <button type="button" onClick={confirm} disabled={busy} className="inline-flex items-center gap-sm rounded-lg bg-primary-container px-lg py-2 font-headline text-headline text-on-primary-container disabled:opacity-60">
              {busy ? "Submitting…" : "Confirm enrollment"}
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
