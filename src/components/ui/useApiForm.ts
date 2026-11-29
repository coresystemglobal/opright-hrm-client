"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { useToast } from "./Toast";

/** Submit helper for forms: busy/error state, success toast, and a data refresh (or redirect). */
export function useApiForm<T = unknown>() {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(path: string, init: { method?: string; json?: unknown }, opts: { success?: string; redirectTo?: string; onDone?: (result: T) => void } = {}) {
    setBusy(true);
    setError(null);
    try {
      const result = await api<T>(path, { method: init.method ?? "POST", json: init.json ?? {} });
      if (opts.success) toast(opts.success, "success");
      opts.onDone?.(result);
      if (opts.redirectTo) router.push(opts.redirectTo);
      router.refresh();
      return result;
    } catch (e) {
      setError((e as Error).message);
      return null;
    } finally {
      setBusy(false);
    }
  }

  return { busy, error, setError, submit };
}
