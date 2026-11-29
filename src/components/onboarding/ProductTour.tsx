"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useState } from "react";

type Step = { selector: string; title: string; body: string };

/** Each step spotlights a real element of the app shell (the Stitch tour used a static screenshot). */
const STEPS: Step[] = [
  { selector: 'nav[aria-label="Main"] a[href^="/dashboard"]', title: "Your dashboard", body: "Start here each day: clock in, check your leave balance and see what needs your attention." },
  { selector: 'nav[aria-label="Main"] a[href="/people"]', title: "People", body: "Find anyone in the directory, see who reports to whom and keep your own profile up to date." },
  { selector: 'nav[aria-label="Main"] a[href="/leave"], nav[aria-label="Main"] a[href^="/leave"]', title: "Time off", body: "Request leave, see your balances and check who's away on the team calendar." },
  { selector: 'nav[aria-label="Main"] a[href^="/payroll"]', title: "Pay", body: "Your payslips appear here after each payroll run, with a full breakdown of earnings and deductions." },
  { selector: 'form[role="search"]', title: "Search", body: "Jump straight to a colleague by name, email or job title." },
  { selector: 'a[aria-label="AI assistant"]', title: "Ask the assistant", body: "Ask things like “How many leave days do I have?” or “Book Friday off”. It only sees your own records." },
];

const PAD = 8;

export function ProductTour() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const active = params.get("tour") === "1";
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [done, setDone] = useState(false);

  const steps = STEPS; // resolved lazily so hidden targets (e.g. role-filtered nav) are skipped
  const step = steps[index];

  const measure = useCallback(() => {
    if (!step) return;
    const el = [...document.querySelectorAll<HTMLElement>(step.selector)].find((e) => e.offsetParent !== null);
    if (!el) {
      // Not visible for this role/viewport: skip it.
      setIndex((i) => (i < steps.length - 1 ? i + 1 : i));
      if (index === steps.length - 1) setRect(null);
      return;
    }
    el.scrollIntoView({ block: "nearest" });
    setRect(el.getBoundingClientRect());
  }, [step, index, steps.length]);

  useLayoutEffect(() => {
    // Measuring the DOM and storing the rect is exactly what a layout effect is for.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (active && !done) measure();
  }, [active, done, measure]);

  useEffect(() => {
    if (!active) return;
    const onResize = () => measure();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish(false);
      if (e.key === "ArrowRight" || e.key === "Enter") next();
    };
    addEventListener("resize", onResize);
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("resize", onResize);
      removeEventListener("keydown", onKey);
    };
  });

  function finish(celebrate: boolean) {
    setDone(true);
    if (celebrate) confetti();
    const next = new URLSearchParams(params);
    next.delete("tour");
    setTimeout(() => router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false }), celebrate ? 1200 : 0);
  }
  function next() {
    if (index >= steps.length - 1) finish(true);
    else setIndex((i) => i + 1);
  }

  if (!active || done || !rect) return null;
  const tipTop = Math.min(innerHeight - 220, Math.max(16, rect.top));
  const right = rect.right + 24 + 320 < innerWidth;
  const tipLeft = right ? rect.right + 24 : Math.max(16, Math.min(innerWidth - 336, rect.left));
  const below = !right;

  return (
    <div className="fixed inset-0 z-[90]" role="dialog" aria-modal="true" aria-label={`Tour step ${index + 1} of ${steps.length}: ${step.title}`}>
      {/* Spotlight: a transparent hole with a huge shadow dimming everything else. */}
      <div
        className="pointer-events-none absolute rounded-xl transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)]"
        style={{ top: rect.top - PAD, left: rect.left - PAD, width: rect.width + PAD * 2, height: rect.height + PAD * 2, boxShadow: "0 0 0 9999px rgba(10,14,30,.62), 0 0 0 3px var(--color-primary-container)" }}
      />
      <div
        key={index}
        className="toast-in absolute w-80 rounded-2xl border border-outline-variant/40 bg-surface-container-lowest p-md shadow-level-3"
        style={{ top: below ? rect.bottom + PAD + 12 : tipTop, left: tipLeft }}
      >
        <p className="mb-xs font-footnote text-[12px] font-semibold uppercase tracking-wide text-primary">Step {index + 1} of {steps.length}</p>
        <h2 className="mb-xs font-title-3 text-title-3 text-on-surface">{step.title}</h2>
        <p className="mb-md font-body text-footnote text-on-surface-variant">{step.body}</p>
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5">
            {steps.map((_, i) => (
              <span key={i} className={`h-2 rounded-full transition-all ${i === index ? "w-5 bg-primary-container" : i < index ? "w-2 bg-primary" : "w-2 bg-surface-variant"}`} />
            ))}
          </div>
          <div className="flex gap-xs">
            <button type="button" onClick={() => finish(false)} className="rounded-lg px-sm py-1 font-headline text-footnote text-on-surface-variant hover:text-on-surface">Skip</button>
            <button type="button" autoFocus onClick={next} className="rounded-lg bg-primary-container px-md py-1 font-headline text-footnote text-on-primary-container">{index === steps.length - 1 ? "Finish" : "Next"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Short burst of confetti (Web Animations; skipped for reduced motion). */
function confetti() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["var(--color-series-1)", "var(--color-series-2)", "var(--color-series-3)", "var(--color-series-4)", "var(--color-series-5)"];
  for (let i = 0; i < 90; i++) {
    const piece = document.createElement("span");
    const size = 6 + Math.random() * 6;
    piece.style.cssText = `position:fixed;top:-12px;left:${Math.random() * 100}vw;width:${size}px;height:${size * 0.5}px;background:${colors[i % colors.length]};border-radius:2px;z-index:95;pointer-events:none`;
    document.body.appendChild(piece);
    piece
      .animate([{ transform: "translateY(0) rotate(0)", opacity: 1 }, { transform: `translateY(${innerHeight + 40}px) translateX(${(Math.random() - 0.5) * 240}px) rotate(${Math.random() * 720}deg)`, opacity: 0.9 }], {
        duration: 1600 + Math.random() * 1400,
        delay: Math.random() * 300,
        easing: "cubic-bezier(.2,.6,.4,1)",
      })
      .finished.then(() => piece.remove());
  }
}
