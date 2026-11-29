"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Application } from "@/lib/types";
import { api } from "@/lib/api";
import { fmtDate, timeAgo } from "@/lib/format";
import { useToast } from "@/components/ui/Toast";
import { Avatar } from "@/components/ui/Avatar";
import { Dialog, Field, FormError } from "@/components/ui/Dialog";
import { useApiForm } from "@/components/ui/useApiForm";
import { inputClass, primaryButton, secondaryButton } from "@/components/ui/kit";

const COLUMNS = [
  { stage: "APPLIED", label: "Applied", dot: "bg-outline" },
  { stage: "SCREENING", label: "Screening", dot: "bg-secondary" },
  { stage: "PHONE_SCREEN", label: "Phone Screen", dot: "bg-secondary" },
  { stage: "TECHNICAL_TEST", label: "Technical", dot: "bg-tertiary" },
  { stage: "INTERVIEW", label: "Interview", dot: "bg-primary-container" },
  { stage: "REFERENCE_CHECK", label: "References", dot: "bg-primary" },
  { stage: "OFFER", label: "Offer", dot: "bg-warning" },
  { stage: "HIRED", label: "Hired", dot: "bg-success" },
];

/** Drag cards between stages; the API enforces valid transitions and the board snaps back on error. */
export function PipelineBoard({ applications }: { applications: Application[] }) {
  const router = useRouter();
  const toast = useToast();
  const [items, setItems] = useState(applications);
  const [dragging, setDragging] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [showRejected, setShowRejected] = useState(false);

  async function move(id: string, stage: string) {
    const app = items.find((a) => a.id === id);
    if (!app || app.stage === stage) return;
    const previous = items;
    setItems((list) => list.map((a) => (a.id === id ? { ...a, stage } : a)));
    try {
      await api(`api/v1/applications/${id}/stage`, { method: "POST", json: { stage } });
      toast(`${app.candidate.firstName} moved to ${COLUMNS.find((c) => c.stage === stage)?.label ?? stage.toLowerCase()}`, "success");
      router.refresh();
    } catch (e) {
      setItems(previous);
      toast((e as Error).message, "error");
    }
  }

  const rejected = items.filter((a) => a.stage === "REJECTED" || a.stage === "WITHDRAWN");
  return (
    <>
      <div className="flex gap-md overflow-x-auto pb-md">
        {COLUMNS.map((col) => {
          const cards = items.filter((a) => a.stage === col.stage);
          return (
            <section
              key={col.stage}
              aria-label={col.label}
              onDragOver={(e) => {
                e.preventDefault();
                setOver(col.stage);
              }}
              onDragLeave={() => setOver((o) => (o === col.stage ? null : o))}
              onDrop={(e) => {
                e.preventDefault();
                setOver(null);
                const id = e.dataTransfer.getData("text/plain");
                if (id) move(id, col.stage);
              }}
              className={`flex w-72 shrink-0 flex-col rounded-xl border p-sm transition-colors ${over === col.stage ? "border-primary-container bg-primary-fixed/30" : "border-outline-variant/40 bg-surface-container-low"}`}
            >
              <header className="mb-sm flex items-center justify-between px-xs">
                <h2 className="flex items-center gap-xs font-headline text-footnote text-on-surface">
                  <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                  {col.label}
                </h2>
                <span className="rounded-full bg-surface-container-high px-sm font-footnote text-[12px] text-on-surface-variant">{cards.length}</span>
              </header>
              <ul className="flex min-h-24 flex-col gap-sm">
                {cards.map((a) => (
                  <li
                    key={a.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData("text/plain", a.id);
                      setDragging(a.id);
                    }}
                    onDragEnd={() => setDragging(null)}
                    className={`cursor-grab rounded-lg border border-outline-variant/50 bg-surface-container-lowest p-sm shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-level-2 active:cursor-grabbing ${dragging === a.id ? "rotate-2 opacity-50" : ""}`}
                  >
                    <Link href={`/recruitment/candidates/${a.id}`} className="flex items-center gap-sm" draggable={false}>
                      <Avatar firstName={a.candidate.firstName} lastName={a.candidate.lastName} size={32} />
                      <span className="min-w-0">
                        <span className="block truncate font-headline text-footnote text-on-surface">{a.candidate.firstName} {a.candidate.lastName}</span>
                        <span className="block truncate font-footnote text-[12px] text-on-surface-variant">{a.job.title}</span>
                      </span>
                    </Link>
                    {a.interviews[0] && (
                      <p className="mt-xs flex items-center gap-1 rounded-md bg-primary-fixed/50 px-xs py-0.5 font-footnote text-[11px] text-on-primary-fixed-variant">
                        <span className="material-symbols-outlined text-[14px]">event</span>
                        {fmtDate(a.interviews[0].scheduledAt, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                      </p>
                    )}
                    <div className="mt-xs flex items-center justify-between font-footnote text-[11px] text-on-surface-variant">
                      <span>{timeAgo(a.appliedAt)}</span>
                      <span className="flex items-center gap-xs">
                        {a.rating ? <span className="text-warning">{"★".repeat(a.rating)}</span> : null}
                        {a._count.comments > 0 && (
                          <span className="flex items-center"><span className="material-symbols-outlined text-[14px]">chat_bubble</span>{a._count.comments}</span>
                        )}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      {rejected.length > 0 && (
        <div className="mt-sm">
          <button type="button" onClick={() => setShowRejected((v) => !v)} className="font-headline text-footnote text-on-surface-variant hover:text-on-surface">
            {showRejected ? "Hide" : "Show"} {rejected.length} rejected / withdrawn
          </button>
          {showRejected && (
            <ul className="mt-sm flex flex-wrap gap-sm">
              {rejected.map((a) => (
                <li key={a.id}>
                  <Link href={`/recruitment/candidates/${a.id}`} className="rounded-full bg-surface-container-high px-md py-1 font-footnote text-footnote text-on-surface-variant hover:text-on-surface">
                    {a.candidate.firstName} {a.candidate.lastName} · {a.job.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </>
  );
}

export function AddCandidateButton({ jobs, defaultJobId }: { jobs: { id: string; title: string }[]; defaultJobId?: string }) {
  const [open, setOpen] = useState(false);
  const { busy, error, submit } = useApiForm();
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} disabled={!jobs.length} className={primaryButton}>
        <span className="material-symbols-outlined">person_add</span>Add candidate
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Add candidate">
        <form
          className="flex flex-col gap-md"
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            const v = (k: string) => String(f.get(k) ?? "").trim() || undefined;
            submit("api/v1/applications", { json: { jobId: v("jobId"), firstName: v("firstName"), lastName: v("lastName"), email: v("email"), phone: v("phone"), currentTitle: v("currentTitle"), linkedinUrl: v("linkedinUrl"), source: v("source") } }, { success: "Candidate added", onDone: () => setOpen(false) });
          }}
        >
          <Field label="Job">
            <select name="jobId" defaultValue={defaultJobId ?? jobs[0]?.id} className={inputClass}>
              {jobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-md">
            <Field label="First name"><input name="firstName" required className={inputClass} /></Field>
            <Field label="Last name"><input name="lastName" required className={inputClass} /></Field>
          </div>
          <Field label="Email"><input name="email" type="email" required className={inputClass} /></Field>
          <div className="grid grid-cols-2 gap-md">
            <Field label="Phone"><input name="phone" className={inputClass} /></Field>
            <Field label="Current title"><input name="currentTitle" className={inputClass} /></Field>
          </div>
          <div className="grid grid-cols-2 gap-md">
            <Field label="LinkedIn URL"><input name="linkedinUrl" type="url" className={inputClass} /></Field>
            <Field label="Source">
              <select name="source" defaultValue="Referral" className={inputClass}>
                {["Referral", "LinkedIn", "Careers page", "Job board", "Agency", "Other"].map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
          </div>
          <FormError message={error} />
          <div className="flex justify-end gap-sm">
            <button type="button" onClick={() => setOpen(false)} className={secondaryButton}>Cancel</button>
            <button type="submit" disabled={busy} className={primaryButton}>Add</button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
