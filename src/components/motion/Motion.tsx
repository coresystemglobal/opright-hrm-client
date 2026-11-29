"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/**
 * Motion layer: staggered entrances for cards and table rows, growing bars,
 * drawn chart lines and button ripples, re-run after every navigation.
 *
 * Everything uses the Web Animations API (element.animate), which never
 * touches the DOM attributes React manages, so it can't cause hydration
 * mismatches. Skipped entirely when the user prefers reduced motion.
 */
export function Motion({ root = "#content" }: { root?: string }) {
  const pathname = usePathname();

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const cleanups: (() => void)[] = [];
    // Let the new page paint and hydrate first.
    const frame = requestAnimationFrame(() => {
      const scope = document.querySelector<HTMLElement>(root);
      if (!scope) return;
      cleanups.push(entrances(scope));
      growBars(scope);
      drawCharts(scope);
    });
    cleanups.push(ripples());
    return () => {
      cancelAnimationFrame(frame);
      cleanups.forEach((c) => c());
    };
  }, [pathname, root]);

  return null;
}

const EASE = "cubic-bezier(.22,1,.36,1)";
const CARD = ":is(.rounded-xl,.rounded-2xl,.rounded-lg):is([class*='border'],[class*='shadow'],.card-shadow)";

function entrances(scope: HTMLElement) {
  const cards = [...scope.querySelectorAll<HTMLElement>(CARD)].filter((el) => {
    if (["BUTTON", "A", "INPUT", "SELECT", "TEXTAREA", "LABEL", "SUMMARY"].includes(el.tagName)) return false;
    if (el.offsetHeight < 64 || el.offsetWidth < 120) return false;
    return !el.parentElement?.closest(CARD); // outermost cards only
  });
  const rows = [...scope.querySelectorAll<HTMLElement>("tbody tr, [data-animate-row]")].slice(0, 40);

  let index = 0;
  const play = (el: HTMLElement, delay: number) => {
    const row = el.tagName === "TR" || el.hasAttribute("data-animate-row");
    el.animate(
      row
        ? [{ opacity: 0, transform: "translateX(-6px)" }, { opacity: 1, transform: "none" }]
        : [{ opacity: 0, transform: "translateY(14px) scale(.985)" }, { opacity: 1, transform: "none" }],
      { duration: row ? 420 : 620, delay, easing: EASE, fill: "backwards" },
    );
  };

  // Visible now: stagger immediately. Below the fold: animate when scrolled into view.
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        play(entry.target as HTMLElement, 0);
        io.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -40px 0px" },
  );
  for (const el of [...cards, ...rows]) {
    if (el.getBoundingClientRect().top < innerHeight) play(el, Math.min(index++, 10) * 55);
    else io.observe(el);
  }
  return () => io.disconnect();
}

function growBars(scope: HTMLElement) {
  const horizontal = [...scope.querySelectorAll<HTMLElement>("[style*='width']")].filter((el) => {
    const w = el.style.width;
    return w.endsWith("%") && parseFloat(w) > 0 && el.offsetHeight <= 16 && Boolean(el.parentElement?.className.includes("rounded"));
  });
  const vertical = [...scope.querySelectorAll<HTMLElement>("[style*='height']")].filter((el) => {
    const h = el.style.height;
    return h.endsWith("%") && parseFloat(h) > 0 && el.offsetWidth <= 80 && el.className.includes("rounded");
  });
  horizontal.forEach((el, i) => el.animate([{ width: "0%" }, { width: el.style.width }], { duration: 1000, delay: 120 + Math.min(i, 12) * 60, easing: EASE, fill: "backwards" }));
  vertical.forEach((el, i) => el.animate([{ height: "0%" }, { height: el.style.height }], { duration: 900, delay: 120 + Math.min(i, 12) * 50, easing: EASE, fill: "backwards" }));

  // Progress rings: sweep the arc from empty to its value.
  scope.querySelectorAll<SVGCircleElement>("circle[stroke-dasharray][stroke-dashoffset]").forEach((c, i) => {
    const full = parseFloat(c.getAttribute("stroke-dasharray") ?? "0");
    const final = c.getAttribute("stroke-dashoffset") ?? "0";
    if (!full) return;
    c.animate([{ strokeDashoffset: `${full}` }, { strokeDashoffset: final }], { duration: 1200, delay: 150 + i * 80, easing: EASE, fill: "backwards" });
  });
}

function drawCharts(scope: HTMLElement) {
  scope.querySelectorAll<SVGPathElement>("path.chart-path").forEach((path, i) => {
    const length = path.getTotalLength();
    path.animate([{ strokeDasharray: `${length}`, strokeDashoffset: `${length}` }, { strokeDasharray: `${length}`, strokeDashoffset: "0" }], {
      duration: 1500,
      delay: 200 + i * 120,
      easing: "cubic-bezier(.65,0,.35,1)",
    });
  });
}

function ripples() {
  const onDown = (e: PointerEvent) => {
    const button = (e.target as HTMLElement).closest<HTMLElement>("#clock-btn, [data-ripple], button[class*='bg-primary'], a[class*='bg-primary']");
    if (!button) return;
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height) * 2;
    // A detached overlay clipped to the button, so React's children are never touched.
    const frame = document.createElement("span");
    frame.style.cssText = `position:fixed;left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px;overflow:hidden;pointer-events:none;z-index:80;border-radius:${getComputedStyle(button).borderRadius}`;
    const ink = document.createElement("span");
    ink.className = "motion-ripple";
    ink.style.cssText = `position:absolute;left:${e.clientX - rect.left - size / 2}px;top:${e.clientY - rect.top - size / 2}px;width:${size}px;height:${size}px;color:#fff`;
    frame.appendChild(ink);
    document.body.appendChild(frame);
    setTimeout(() => frame.remove(), 650);
  };
  document.addEventListener("pointerdown", onDown);
  return () => document.removeEventListener("pointerdown", onDown);
}
