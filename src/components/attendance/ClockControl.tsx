"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useToast } from "@/components/ui/Toast";

type Today = { clockedIn: boolean; currentSession: { clockIn: string } | null; todayHours: number };

/** The big clock-in/out button from the Stitch "Clock In/Out" screen, backed by /api/v1/attendance. */
export function ClockControl() {
  const toast = useToast();
  const router = useRouter();
  const [state, setState] = useState<Today | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<Today>("api/v1/attendance/today").then(setState).catch(() => setState({ clockedIn: false, currentSession: null, todayHours: 0 }));
  }, []);

  async function toggle() {
    const clockingIn = !state?.clockedIn;
    setBusy(true);
    try {
      await api(`api/v1/attendance/${clockingIn ? "clock-in" : "clock-out"}`, { method: "POST", json: {} });
      setState(await api<Today>("api/v1/attendance/today"));
      toast(clockingIn ? "You're clocked in. Have a great day!" : "Clocked out. See you tomorrow.", "success");
      router.refresh(); // update today's log and weekly hours
    } catch (error) {
      toast((error as Error).message, "error");
    } finally {
      setBusy(false);
    }
  }

  const clockedIn = Boolean(state?.clockedIn);
  const since = state?.currentSession ? new Date(state.currentSession.clockIn).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : null;

  return (
    <>
      <div
        className={`mb-xl flex items-center gap-xs rounded-full px-sm py-1 font-footnote text-footnote transition-colors ${
          clockedIn ? "bg-success/15 text-success" : "bg-error-container/40 text-error"
        }`}
      >
        <span className={`h-2 w-2 rounded-full ${clockedIn ? "animate-pulse-dot bg-success" : "bg-error"}`} />
        {state === null ? "Checking status…" : clockedIn ? `Clocked in since ${since}` : "Currently Clocked Out"}
      </div>
      <button
        id="clock-btn"
        type="button"
        onClick={toggle}
        disabled={busy || state === null}
        className={`group relative flex h-[160px] w-[160px] flex-col items-center justify-center gap-sm overflow-hidden rounded-full text-white transition-all duration-300 hover:scale-[1.03] active:scale-95 disabled:opacity-70 ${
          clockedIn ? "bg-error shadow-[0_8px_24px_rgba(255,59,48,0.3)]" : "clock-pulse bg-[#34C759]"
        }`}
      >
        <span className="material-symbols-outlined text-[40px] transition-transform group-hover:scale-110">{busy ? "progress_activity" : clockedIn ? "logout" : "touch_app"}</span>
        <span className="font-title-3 text-title-3 tracking-tight">{clockedIn ? "Clock Out" : "Clock In"}</span>
      </button>
      <p className="mt-sm font-footnote text-footnote text-on-surface-variant">
        {state && state.todayHours > 0 ? `${state.todayHours} h logged today` : "Tap to log your time"}
      </p>
    </>
  );
}
