"use client";

import { useState } from "react";
import { titleCase } from "@/lib/format";
import { useApiForm } from "@/components/ui/useApiForm";
import { Dialog, Field, FormError } from "@/components/ui/Dialog";
import { inputClass, primaryButton, secondaryButton } from "@/components/ui/kit";

/** Move to the next allowed stage, or reject with a reason. */
export function CandidateActions({ applicationId, nextStages }: { applicationId: string; nextStages: string[] }) {
  const [rejecting, setRejecting] = useState(false);
  const move = useApiForm();
  const reject = useApiForm();
  const forward = nextStages.filter((s) => s !== "REJECTED" && s !== "WITHDRAWN");

  return (
    <div className="flex flex-wrap gap-sm">
      {nextStages.includes("REJECTED") && (
        <button type="button" onClick={() => setRejecting(true)} className="rounded-lg border border-error/40 px-md py-2 font-headline text-footnote text-error hover:bg-error-container/40">
          Reject
        </button>
      )}
      {forward.map((s, i) => (
        <button
          key={s}
          type="button"
          disabled={move.busy}
          onClick={() => move.submit(`api/v1/applications/${applicationId}/stage`, { json: { stage: s } }, { success: `Moved to ${titleCase(s)}` })}
          className={i === 0 ? primaryButton : secondaryButton}
        >
          {i === 0 && <span className="material-symbols-outlined text-[18px]">arrow_forward</span>}
          Move to {titleCase(s)}
        </button>
      ))}
      {move.error && <FormError message={move.error} />}
      <Dialog open={rejecting} onClose={() => setRejecting(false)} title="Reject candidate">
        <form
          className="flex flex-col gap-md"
          onSubmit={(e) => {
            e.preventDefault();
            const reason = String(new FormData(e.currentTarget).get("reason") || "") || undefined;
            reject.submit(`api/v1/applications/${applicationId}/stage`, { json: { stage: "REJECTED", rejectionReason: reason } }, { success: "Candidate rejected", onDone: () => setRejecting(false) });
          }}
        >
          <Field label="Reason (kept internal)">
            <select name="reason" className={inputClass}>
              {["Not enough relevant experience", "Skills mismatch", "Position filled", "Salary expectations", "Withdrew interest", "Other"].map((r) => <option key={r}>{r}</option>)}
            </select>
          </Field>
          <FormError message={reject.error} />
          <div className="flex justify-end gap-sm">
            <button type="button" onClick={() => setRejecting(false)} className={secondaryButton}>Cancel</button>
            <button type="submit" disabled={reject.busy} className="rounded-lg bg-error px-md py-2 font-headline text-headline text-on-error">Reject</button>
          </div>
        </form>
      </Dialog>
    </div>
  );
}

export function AddNote({ applicationId }: { applicationId: string }) {
  const [text, setText] = useState("");
  const { busy, error, submit } = useApiForm();
  return (
    <form
      className="flex flex-col gap-xs"
      onSubmit={(e) => {
        e.preventDefault();
        submit(`api/v1/applications/${applicationId}/comments`, { json: { content: text } }, { success: "Note added", onDone: () => setText("") });
      }}
    >
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2} required placeholder="Add an evaluation note…" className={inputClass} />
      <FormError message={error} />
      <button type="submit" disabled={busy || !text.trim()} className="self-end rounded-lg bg-primary-container px-md py-1.5 font-headline text-footnote text-on-primary-container disabled:opacity-50">Add note</button>
    </form>
  );
}

export function RateCandidate({ applicationId, rating }: { applicationId: string; rating: number | null }) {
  const { busy, submit } = useApiForm();
  const [hover, setHover] = useState(0);
  const shown = hover || rating || 0;
  return (
    <div className="flex" role="radiogroup" aria-label="Candidate rating" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" disabled={busy} aria-label={`${n} star${n > 1 ? "s" : ""}`} aria-checked={rating === n} role="radio" onMouseEnter={() => setHover(n)} onClick={() => submit(`api/v1/applications/${applicationId}/rating`, { json: { rating: n } }, { success: "Rating saved" })} className="transition-transform hover:scale-125">
          <span className={`material-symbols-outlined text-[22px] ${n <= shown ? "fill text-warning" : "text-outline-variant"}`}>star</span>
        </button>
      ))}
    </div>
  );
}
