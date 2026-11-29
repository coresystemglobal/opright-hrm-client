"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { api } from "@/lib/api";
import { useToast } from "./Toast";

/**
 * A button that performs one API call, reports the result as a toast and
 * re-renders the server data. Optional `confirm` asks first (inline, no browser dialog).
 */
export function ActionButton({
  path,
  method = "POST",
  body,
  children,
  className,
  success,
  confirm,
  redirectTo,
  disabled,
  title,
}: {
  path: string;
  method?: "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  children: React.ReactNode;
  className?: string;
  success?: string;
  confirm?: string;
  redirectTo?: string;
  disabled?: boolean;
  title?: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const [, startTransition] = useTransition();

  async function run() {
    setAsking(false);
    setBusy(true);
    try {
      await api(path, { method, json: body ?? {} });
      if (success) toast(success, "success");
      startTransition(() => {
        if (redirectTo) router.push(redirectTo);
        router.refresh();
      });
    } catch (error) {
      toast((error as Error).message, "error");
    } finally {
      setBusy(false);
    }
  }

  if (asking) {
    return (
      <span className="toast-in inline-flex items-center gap-xs rounded-lg bg-surface-container-high px-sm py-1 font-footnote text-footnote text-on-surface">
        {confirm}
        <button type="button" onClick={run} className="rounded-md bg-primary-container px-sm py-0.5 font-semibold text-on-primary-container">
          Yes
        </button>
        <button type="button" onClick={() => setAsking(false)} className="rounded-md px-sm py-0.5 text-on-surface-variant hover:bg-surface-container-highest">
          No
        </button>
      </span>
    );
  }

  return (
    <button type="button" title={title} disabled={busy || disabled} onClick={() => (confirm ? setAsking(true) : run())} className={className} aria-busy={busy}>
      {busy ? <span className="material-symbols-outlined animate-spin text-[18px]">progress_activity</span> : children}
    </button>
  );
}
