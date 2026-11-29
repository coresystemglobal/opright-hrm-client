"use client";

/** Opens the browser print dialog (which also offers "Save as PDF"); print CSS limits output to [data-print]. */
export function PrintButton({ label = "Print", icon = "print", className }: { label?: string; icon?: string; className?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className={className}>
      <span className="material-symbols-outlined text-[18px]">{icon}</span>
      {label}
    </button>
  );
}
