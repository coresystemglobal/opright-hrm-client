"use client";

import { useEffect, useState } from "react";

const NUMERIC = /^([^\d-]*)(-?[\d,]*\.?\d+)(.*)$/;

/**
 * Renders the final value on the server (so it is correct without JS), then
 * counts up from zero once mounted, keeping the original formatting
 * ("1,248", "94%", "₦4.2M").
 */
export function CountUp({ value, duration = 1100 }: { value: string | number; duration?: number }) {
  const text = String(value);
  // Only set while animating; otherwise the real value renders.
  const [frameText, setFrameText] = useState<string | null>(null);

  useEffect(() => {
    const match = text.match(NUMERIC);
    if (!match || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const [, prefix, raw, suffix] = match;
    const target = Number(raw.replace(/,/g, ""));
    if (!Number.isFinite(target) || target === 0) return;
    const decimals = raw.includes(".") ? raw.split(".")[1].length : 0;
    const grouped = raw.includes(",");
    const format = (n: number) => prefix + n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: grouped }) + suffix;

    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      setFrameText(t < 1 ? format(target * (1 - Math.pow(1 - t, 4))) : null);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text, duration]);

  return <span className="tabular-nums">{frameText ?? text}</span>;
}
