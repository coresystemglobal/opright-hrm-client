"use client";

import { useEffect, useState } from "react";

/** Ticking clock for the Clock In/Out screen (empty on the server to avoid a time mismatch). */
export function LiveClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0); // first tick right after mount, then every second
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);
  return (
    <div className="mb-xl text-center">
      <div className="mb-sm font-display text-[48px] leading-none tracking-tighter text-on-background tabular-nums" aria-live="off">
        {now ? now.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }) : "--:--:--"}
      </div>
      <div className="font-headline text-headline text-on-surface-variant">{now ? now.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" }) : " "}</div>
    </div>
  );
}
