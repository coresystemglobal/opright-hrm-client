"use client";

/** Builds a CSV in the browser from rows already on the page (no extra request). */
export function DownloadCsv({ filename, header, rows, className, label = "Download CSV" }: { filename: string; header: string[]; rows: (string | number | null)[][]; className?: string; label?: string }) {
  function download() {
    const escape = (v: string | number | null) => {
      const s = v === null ? "" : String(v);
      // Quote fields with separators/quotes, and neutralise spreadsheet formula injection.
      const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
      return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
    };
    const csv = [header, ...rows].map((r) => r.map(escape).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
  return (
    <button type="button" onClick={download} disabled={!rows.length} className={className ?? "inline-flex items-center gap-xs font-headline text-footnote text-primary hover:underline disabled:opacity-50"}>
      <span className="material-symbols-outlined text-[18px]">download</span>
      {label}
    </button>
  );
}
