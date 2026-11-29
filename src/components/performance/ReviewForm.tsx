"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { useToast } from "@/components/ui/Toast";
import { FormError } from "@/components/ui/Dialog";
import { inputClass, primaryButton, secondaryButton } from "@/components/ui/kit";

type Ratings = Record<string, { rating: number; comment?: string }>;
const LABELS = ["", "Needs improvement", "Developing", "Meets expectations", "Exceeds expectations", "Outstanding"];

function Stars({ value, onChange, readOnly, label }: { value: number; onChange: (n: number) => void; readOnly: boolean; label: string }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div className="flex items-center gap-sm">
      <div role="radiogroup" aria-label={`${label} rating`} className="flex" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} – ${LABELS[n]}`}
            disabled={readOnly}
            onMouseEnter={() => !readOnly && setHover(n)}
            onClick={() => onChange(n)}
            className={`p-0.5 transition-transform ${readOnly ? "cursor-default" : "hover:scale-125"}`}
          >
            <span className={`material-symbols-outlined text-[28px] transition-colors ${n <= shown ? "fill text-warning" : "text-outline-variant"}`}>star</span>
          </button>
        ))}
      </div>
      <span className="font-footnote text-footnote text-on-surface-variant">{shown ? LABELS[shown] : readOnly ? "Not rated" : "Select a rating"}</span>
    </div>
  );
}

export function ReviewForm({
  reviewId,
  competencies,
  initial,
  readOnly,
  canAcknowledge,
}: {
  reviewId: string;
  competencies: string[];
  initial: { ratings: Ratings; strengths: string | null; improvements: string | null };
  readOnly: boolean;
  canAcknowledge: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [ratings, setRatings] = useState<Ratings>(initial.ratings ?? {});
  const [strengths, setStrengths] = useState(initial.strengths ?? "");
  const [improvements, setImprovements] = useState(initial.improvements ?? "");
  const [busy, setBusy] = useState<null | "save" | "submit" | "ack">(null);
  const [error, setError] = useState<string | null>(null);

  const set = (c: string, patch: Partial<{ rating: number; comment: string }>) => setRatings((r) => ({ ...r, [c]: { ...(r[c] ?? { rating: 0 }), ...patch } }));
  const rated = competencies.filter((c) => ratings[c]?.rating);
  const overall = rated.length ? rated.reduce((s, c) => s + ratings[c].rating, 0) / rated.length : null;

  async function send(kind: "save" | "submit") {
    setBusy(kind);
    setError(null);
    const clean = Object.fromEntries(Object.entries(ratings).filter(([, v]) => v.rating)) as Ratings;
    try {
      await api(`api/v1/performance/reviews/${reviewId}${kind === "submit" ? "/submit" : ""}`, { method: kind === "submit" ? "POST" : "PATCH", json: { ratings: clean, strengths, improvements } });
      toast(kind === "submit" ? "Review submitted" : "Draft saved", "success");
      if (kind === "submit") router.push("/performance/cycles");
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function acknowledge() {
    setBusy("ack");
    try {
      await api(`api/v1/performance/reviews/${reviewId}/acknowledge`, { method: "POST", json: {} });
      toast("Thanks, your manager will see you've read it.", "success");
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-col gap-lg">
      {competencies.map((c) => (
        <section key={c} className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
          <h3 className="mb-sm font-title-3 text-title-3 text-on-surface">{c}</h3>
          <Stars label={c} value={ratings[c]?.rating ?? 0} readOnly={readOnly} onChange={(n) => set(c, { rating: n })} />
          {readOnly ? (
            ratings[c]?.comment && <p className="mt-sm font-body text-footnote text-on-surface">{ratings[c].comment}</p>
          ) : (
            <textarea value={ratings[c]?.comment ?? ""} onChange={(e) => set(c, { comment: e.target.value })} rows={2} placeholder="Examples and evidence (optional)…" aria-label={`${c} comments`} className={`${inputClass} mt-sm`} />
          )}
        </section>
      ))}

      {[
        { label: "Key strengths", value: strengths, setter: setStrengths },
        { label: "Areas to develop", value: improvements, setter: setImprovements },
      ].map((f) => (
        <section key={f.label} className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
          <h3 className="mb-sm font-title-3 text-title-3 text-on-surface">{f.label}</h3>
          {readOnly ? <p className="font-body text-body text-on-surface">{f.value || <span className="text-on-surface-variant">—</span>}</p> : <textarea value={f.value} onChange={(e) => f.setter(e.target.value)} rows={3} className={inputClass} />}
        </section>
      ))}

      <FormError message={error} />
      <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-sm rounded-xl border border-outline-variant/50 bg-surface-container-lowest/90 p-sm backdrop-blur">
        <p className="font-footnote text-footnote text-on-surface-variant">
          {rated.length}/{competencies.length} rated{overall !== null && <> · overall <strong className="text-on-surface">{overall.toFixed(1)}</strong></>}
        </p>
        <div className="flex gap-sm">
          {!readOnly && (
            <>
              <button type="button" onClick={() => send("save")} disabled={Boolean(busy)} className={secondaryButton}>{busy === "save" ? "Saving…" : "Save draft"}</button>
              <button type="button" onClick={() => send("submit")} disabled={Boolean(busy) || rated.length < competencies.length} title={rated.length < competencies.length ? "Rate every competency first" : undefined} className={primaryButton}>
                {busy === "submit" ? "Submitting…" : "Submit review"}
              </button>
            </>
          )}
          {canAcknowledge && (
            <button type="button" onClick={acknowledge} disabled={Boolean(busy)} className={primaryButton}>
              <span className="material-symbols-outlined text-[18px]">done_all</span>
              {busy === "ack" ? "Saving…" : "Acknowledge"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
