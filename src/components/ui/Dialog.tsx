"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

const FOCUSABLE = "a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";
const FIELDS = "input:not([disabled]):not([type=hidden]), select:not([disabled]), textarea:not([disabled])";

const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const isPhone = () => !matchMedia("(min-width: 640px)").matches;

/**
 * Modal per the design system: level-3 shadow, 16px radius, blurred backdrop.
 *
 * - Rendered into `document.body`, so an ancestor with `overflow: hidden` or a transform (cards, entrance
 *   animations) can't clip or re-anchor it.
 * - A centred card on larger screens, a bottom sheet on phones; the header stays put while the body scrolls.
 * - Focus moves to the first field and is kept inside; Escape, the backdrop and × close it — but if a field
 *   was edited, it asks before throwing the changes away. (An explicit Cancel button in the form discards.)
 */
export function Dialog({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  const panel = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const dirty = useRef(false);
  const pressedBackdrop = useRef(false);
  const [confirming, setConfirming] = useState(false);
  const titleId = useId();

  /** Plays the exit animation, then tells the parent to close (so `open` stays true while it runs). */
  const dismiss = useCallback(() => {
    setConfirming(false);
    const el = panel.current;
    const bg = backdrop.current;
    if (!el || !bg || reducedMotion()) return onClose();
    const opts = { duration: 180, easing: "cubic-bezier(.4,0,1,1)", fill: "forwards" as const };
    bg.animate([{ opacity: 1 }, { opacity: 0 }], opts);
    el.animate(isPhone() ? [{ transform: "none" }, { transform: "translateY(100%)" }] : [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(8px) scale(.97)" }], opts).finished.then(onClose, onClose);
  }, [onClose]);

  /** Escape / backdrop / ×: confirm first when there are unsaved edits. */
  const requestClose = useCallback(() => {
    if (dirty.current) setConfirming(true);
    else dismiss();
  }, [dismiss]);

  // Latest close handler for the document listener, without re-running the open effect.
  const requestCloseRef = useRef(requestClose);
  useEffect(() => {
    requestCloseRef.current = requestClose;
  });

  useEffect(() => {
    if (!open) return;
    dirty.current = false;
    const previous = document.activeElement as HTMLElement | null;
    const el = panel.current;
    (el?.querySelector<HTMLElement>(`[data-dialog-body] :is(${FIELDS})`) ?? el?.querySelector<HTMLElement>(FOCUSABLE))?.focus({ preventScroll: true });

    // Entrance: slide up as a sheet on phones, scale-fade as a card elsewhere.
    if (el && backdrop.current && !reducedMotion()) {
      backdrop.current.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 });
      el.animate(isPhone() ? [{ transform: "translateY(100%)" }, { transform: "none" }] : [{ opacity: 0, transform: "translateY(12px) scale(.96)" }, { opacity: 1, transform: "none" }], {
        duration: 280,
        easing: "cubic-bezier(.22,1,.36,1)",
      });
    }

    const markDirty = () => (dirty.current = true);
    el?.addEventListener("input", markDirty);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        requestCloseRef.current();
      }
      if (e.key !== "Tab" || !panel.current) return;
      const focusable = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((node) => node.offsetParent !== null);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    // Lock page scroll without the layout jumping when the scrollbar disappears.
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    const { overflow, paddingRight } = document.body.style;
    document.body.style.overflow = "hidden";
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;

    return () => {
      el?.removeEventListener("input", markDirty);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
      previous?.focus({ preventScroll: true });
    };
  }, [open]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-md">
      <div
        ref={backdrop}
        aria-hidden="true"
        className="absolute inset-0 bg-black/40 backdrop-blur-[12px]"
        // Only a press that starts *and* ends on the backdrop closes — dragging a text selection out of a field doesn't.
        onPointerDown={(e) => (pressedBackdrop.current = e.target === e.currentTarget)}
        onClick={(e) => {
          if (pressedBackdrop.current && e.target === e.currentTarget) requestClose();
          pressedBackdrop.current = false;
        }}
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-outline-variant/40 bg-surface-container-lowest shadow-level-3 sm:max-h-[min(90dvh,56rem)] sm:rounded-2xl ${wide ? "sm:max-w-[42rem]" : "sm:max-w-[32rem]"}`}
      >
        <span aria-hidden="true" className="mx-auto mt-xs h-1 w-10 shrink-0 rounded-full bg-outline-variant sm:hidden" />
        <header className="flex shrink-0 items-center justify-between gap-md border-b border-outline-variant/40 px-lg py-md">
          <h2 id={titleId} className="font-title-3 text-title-3 text-on-surface">{title}</h2>
          <button type="button" onClick={requestClose} aria-label="Close" className="-mr-xs rounded-full p-1 text-on-surface-variant transition-colors hover:bg-surface-container-high">
            <span className="material-symbols-outlined">close</span>
          </button>
        </header>
        {confirming && (
          <div role="alertdialog" aria-label="Discard changes?" className="flex shrink-0 flex-wrap items-center gap-sm border-b border-outline-variant/40 bg-warning/10 px-lg py-sm">
            <span className="material-symbols-outlined text-warning">warning</span>
            <p className="flex-1 font-body text-footnote text-on-surface">You have unsaved changes.</p>
            <button type="button" autoFocus onClick={() => setConfirming(false)} className="rounded-lg px-sm py-1 font-headline text-footnote text-primary hover:bg-surface-container-high">
              Keep editing
            </button>
            <button type="button" onClick={dismiss} className="rounded-lg px-sm py-1 font-headline text-footnote text-error hover:bg-error-container/40">
              Discard
            </button>
          </div>
        )}
        {/* scroll-padding keeps a focused or invalid field clear of a sticky form footer. */}
        <div data-dialog-body className="min-h-0 flex-1 scroll-pt-md scroll-pb-24 overflow-y-auto overscroll-contain px-lg pt-md pb-[max(var(--spacing-md),env(safe-area-inset-bottom))]">
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function Field({ label, children, hint, className = "" }: { label: string; children: React.ReactNode; hint?: string; className?: string }) {
  return (
    <label className={`flex flex-col gap-xs ${className}`}>
      <span className="font-headline text-footnote text-on-surface">{label}</span>
      {children}
      {hint && <span className="font-footnote text-[12px] text-on-surface-variant">{hint}</span>}
    </label>
  );
}

export function FormError({ message }: { message: string | null }) {
  const ref = useRef<HTMLParagraphElement>(null);
  // Long forms scroll; make sure a server error is actually seen.
  useEffect(() => {
    if (message) ref.current?.scrollIntoView({ block: "nearest", behavior: reducedMotion() ? "auto" : "smooth" });
  }, [message]);
  if (!message) return null;
  return (
    <p ref={ref} role="alert" className="flex items-start gap-xs rounded-lg bg-error-container/50 px-sm py-xs font-footnote text-footnote text-on-error-container">
      <span className="material-symbols-outlined text-[18px]">error</span>
      {message}
    </p>
  );
}
