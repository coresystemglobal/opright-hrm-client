"use client";

import { createContext, useCallback, useContext, useState } from "react";

type Tone = "success" | "error" | "info";
type ToastItem = { id: number; tone: Tone; message: string };

const ToastContext = createContext<(message: string, tone?: Tone) => void>(() => {});

const TONES: Record<Tone, { icon: string; bar: string }> = {
  success: { icon: "check_circle", bar: "border-l-success" },
  error: { icon: "error", bar: "border-l-error" },
  info: { icon: "info", bar: "border-l-primary-container" },
};

/** Toasts per the design system: bottom-right on desktop, top-centre on mobile, semantic left border. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => setItems((all) => all.filter((t) => t.id !== id)), []);
  const push = useCallback(
    (message: string, tone: Tone = "info") => {
      const id = Date.now() + Math.random();
      setItems((all) => [...all.slice(-3), { id, tone, message }]);
      setTimeout(() => dismiss(id), 4500);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={push}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-md top-md z-[70] flex flex-col items-center gap-sm md:inset-x-auto md:bottom-lg md:right-lg md:top-auto md:items-end"
      >
        {items.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`toast-in pointer-events-auto flex w-full max-w-[24rem] items-start gap-md rounded-xl border border-outline-variant/40 border-l-4 bg-surface-container-lowest p-md shadow-level-3 ${TONES[t.tone].bar}`}
          >
            <span className={`material-symbols-outlined fill ${t.tone === "error" ? "text-error" : t.tone === "success" ? "text-success" : "text-primary"}`}>
              {TONES[t.tone].icon}
            </span>
            <p className="flex-1 font-body text-body text-on-surface">{t.message}</p>
            <button type="button" aria-label="Dismiss" onClick={() => dismiss(t.id)} className="text-on-surface-variant hover:text-on-surface">
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
