"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import type { LeaveRequest } from "@/lib/types";
import { api } from "@/lib/api";
import { fmtRange, fullName } from "@/lib/format";
import { useToast } from "@/components/ui/Toast";
import { Avatar } from "@/components/ui/Avatar";
import { inputClass } from "@/components/ui/kit";

/** Pending leave list with multi-select; approved items fly out before the list refreshes. */
export function ApprovalQueue({ requests, selectedId }: { requests: LeaveRequest[]; selectedId?: string }) {
  const router = useRouter();
  const toast = useToast();
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const refs = useRef(new Map<string, HTMLLIElement>());

  const toggle = (id: string) => setChecked((s) => (s.has(id) ? new Set([...s].filter((x) => x !== id)) : new Set([...s, id])));

  async function approveSelected() {
    setBusy(true);
    const ids = [...checked];
    const results = await Promise.allSettled(ids.map((id) => api(`api/v1/leave/requests/${id}/approve`, { method: "PATCH", json: {} })));
    const ok = ids.filter((_, i) => results[i].status === "fulfilled");
    await Promise.all(
      ok.map((id) => refs.current.get(id)?.animate([{ transform: "none", opacity: 1 }, { transform: "translateX(40px)", opacity: 0 }], { duration: 350, easing: "ease-in", fill: "forwards" }).finished),
    );
    if (ok.length) toast(`Approved ${ok.length} request${ok.length > 1 ? "s" : ""}`, "success");
    const failed = results.find((r) => r.status === "rejected") as PromiseRejectedResult | undefined;
    if (failed) toast((failed.reason as Error).message, "error");
    setChecked(new Set());
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-sm">
      <div className="flex items-center justify-between px-xs">
        <label className="flex items-center gap-sm font-body text-footnote text-on-surface">
          <input
            type="checkbox"
            checked={checked.size > 0 && checked.size === requests.length}
            onChange={(e) => setChecked(e.target.checked ? new Set(requests.map((r) => r.id)) : new Set())}
            className="rounded border-outline-variant text-primary focus:ring-primary"
          />
          Select all
        </label>
        <button type="button" disabled={!checked.size || busy} onClick={approveSelected} className="rounded-lg bg-primary-container px-sm py-1 font-headline text-footnote text-on-primary-container transition-opacity disabled:opacity-40">
          {busy ? "Approving…" : `Approve selected${checked.size ? ` (${checked.size})` : ""}`}
        </button>
      </div>
      <ul className="flex flex-col gap-sm">
        {requests.map((r) => {
          const active = r.id === selectedId;
          return (
            <li
              key={r.id}
              ref={(el) => {
                if (el) refs.current.set(r.id, el);
              }}
              className={`flex items-start gap-sm rounded-xl border p-sm transition-colors ${active ? "border-2 border-primary-container bg-primary-fixed/30" : "border-outline-variant/50 bg-surface-container-lowest hover:bg-surface-container-low"}`}
            >
              <input type="checkbox" checked={checked.has(r.id)} onChange={() => toggle(r.id)} aria-label={`Select ${fullName(r.employee)}`} className="mt-1 rounded border-outline-variant text-primary focus:ring-primary" />
              <Link href={`?id=${r.id}`} scroll={false} className="flex min-w-0 flex-1 gap-sm">
                <Avatar src={r.employee.avatarUrl} firstName={r.employee.firstName} lastName={r.employee.lastName} size={36} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-xs">
                    <span className="truncate font-headline text-footnote text-on-surface">{fullName(r.employee)}</span>
                    <span className="shrink-0 rounded-full px-sm py-[1px] font-footnote text-[11px] font-semibold text-white" style={{ background: r.leaveType.color ?? "var(--color-primary)" }}>
                      {r.leaveType.name.replace(" Leave", "")}
                    </span>
                  </span>
                  <span className="block truncate font-footnote text-[12px] text-on-surface-variant">{r.employee.department?.name ?? r.employee.jobTitle}</span>
                  <span className="mt-xs flex items-center gap-1 font-footnote text-[12px] text-on-surface-variant">
                    <span className="material-symbols-outlined text-[14px]">calendar_today</span>
                    {fmtRange(r.startDate, r.endDate)} ({r.days} day{r.days === 1 ? "" : "s"})
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Approve / decline the open request with an optional note to the employee. */
export function DecisionPanel({ requestId, name }: { requestId: string; name: string }) {
  const router = useRouter();
  const toast = useToast();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState<null | "approve" | "reject">(null);

  async function decide(kind: "approve" | "reject") {
    setBusy(kind);
    try {
      await api(`api/v1/leave/requests/${requestId}/${kind}`, {
        method: "PATCH",
        json: kind === "reject" ? { rejectionReason: note.trim() || "Request declined by reviewer." } : {},
      });
      toast(kind === "approve" ? `Approved. ${name} has been notified.` : `Declined. ${name} has been notified.`, "success");
      router.replace("/approvals");
      router.refresh();
    } catch (e) {
      toast((e as Error).message, "error");
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-col gap-sm">
      <label className="flex flex-col gap-xs">
        <span className="font-headline text-footnote text-on-surface">Reason / Note</span>
        <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={500} placeholder={`Optional message to ${name}…`} className={inputClass} />
      </label>
      <div className="grid grid-cols-2 gap-sm">
        <button type="button" disabled={Boolean(busy)} onClick={() => decide("reject")} className="rounded-lg border border-error/40 py-2 font-headline text-headline text-error transition-colors hover:bg-error-container/40 disabled:opacity-60">
          {busy === "reject" ? "Declining…" : "Decline"}
        </button>
        <button type="button" disabled={Boolean(busy)} onClick={() => decide("approve")} className="rounded-lg bg-primary-container py-2 font-headline text-headline text-on-primary-container transition-opacity hover:opacity-90 disabled:opacity-60">
          {busy === "approve" ? "Approving…" : "Approve"}
        </button>
      </div>
    </div>
  );
}
