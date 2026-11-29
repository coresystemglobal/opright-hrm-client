"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

const STATUSES = [
  { value: "", label: "All" },
  { value: "ACTIVE", label: "Active" },
  { value: "ONBOARDING", label: "Onboarding" },
  { value: "ON_LEAVE", label: "On Leave" },
  { value: "TERMINATED", label: "Former" },
];

/** Search / department / status filters kept in the URL so views are shareable and the server does the filtering. */
export function DirectoryControls({ departments }: { departments: { id: string; name: string }[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [q, setQ] = useState(params.get("q") ?? "");

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    startTransition(() => router.replace(`${pathname}?${next.toString()}`, { scroll: false }));
  };

  // Debounced search.
  useEffect(() => {
    if (q === (params.get("q") ?? "")) return;
    const t = setTimeout(() => update("q", q.trim()), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const status = params.get("status") ?? "";
  return (
    <div className={`mb-md flex flex-col gap-md rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow md:flex-row md:items-center md:justify-between ${pending ? "opacity-80" : ""}`}>
      <div className="flex flex-1 flex-col gap-sm sm:flex-row">
        <div className="relative w-full sm:max-w-[20rem]">
          <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[20px] text-on-surface-variant">
            {pending ? "progress_activity" : "search"}
          </span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search employees"
            placeholder="Search by name, email or role…"
            className="w-full rounded-lg border border-outline-variant bg-surface-container-low py-2 pl-10 pr-3 font-body text-body text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <select
          aria-label="Department"
          value={params.get("department") ?? ""}
          onChange={(e) => update("department", e.target.value)}
          className="rounded-lg border border-outline-variant bg-surface-container-low py-2 pl-3 pr-8 font-body text-body text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20"
        >
          <option value="">All departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-wrap items-center gap-xs" role="group" aria-label="Status">
        <span className="mr-xs font-footnote text-footnote text-on-surface-variant">Status:</span>
        {STATUSES.map((s) => (
          <button
            key={s.value}
            type="button"
            aria-pressed={status === s.value}
            onClick={() => update("status", s.value)}
            className={`rounded-full px-3 py-1 font-footnote text-footnote transition-colors ${
              status === s.value ? "bg-primary-container text-on-primary-container" : "bg-surface-container-high text-on-surface-variant hover:bg-surface-variant"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ViewToggle({ view }: { view: "list" | "grid" }) {
  const params = useSearchParams();
  const qs = params.toString() ? `?${params.toString()}` : "";
  const item = (v: "list" | "grid", href: string, icon: string, label: string) => (
    <Link
      href={`${href}${qs}`}
      aria-label={label}
      aria-current={view === v ? "page" : undefined}
      className={`flex h-9 w-9 items-center justify-center rounded-md transition-colors ${view === v ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface-variant hover:text-on-surface"}`}
    >
      <span className="material-symbols-outlined text-[20px]">{icon}</span>
    </Link>
  );
  return (
    <div className="flex rounded-lg bg-surface-container-high p-0.5">
      {item("list", "/people", "view_list", "List view")}
      {item("grid", "/people/grid", "grid_view", "Grid view")}
    </div>
  );
}

export function Pagination({ page, totalPages, total, limit, noun = "employees" }: { page: number; totalPages: number; total: number; limit: number; noun?: string }) {
  const params = useSearchParams();
  const pathname = usePathname();
  if (total === 0) return null;
  const href = (p: number) => {
    const next = new URLSearchParams(params);
    next.set("page", String(p));
    return `${pathname}?${next.toString()}`;
  };
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter((p) => p === 1 || p === totalPages || Math.abs(p - page) <= 1);
  return (
    <nav aria-label="Pagination" className="flex flex-col items-center justify-between gap-sm px-md py-sm sm:flex-row">
      <p className="font-footnote text-footnote text-on-surface-variant">
        Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total} {noun}
      </p>
      <div className="flex items-center gap-xs">
        <Link aria-label="Previous page" href={href(Math.max(1, page - 1))} aria-disabled={page === 1} className={`flex h-8 w-8 items-center justify-center rounded-md border border-outline-variant ${page === 1 ? "pointer-events-none opacity-40" : "hover:bg-surface-container-high"}`}>
          <span className="material-symbols-outlined text-[18px]">chevron_left</span>
        </Link>
        {pages.map((p, i) => (
          <span key={p} className="flex items-center gap-xs">
            {i > 0 && p - pages[i - 1] > 1 && <span className="px-1 text-on-surface-variant">…</span>}
            <Link href={href(p)} aria-current={p === page ? "page" : undefined} className={`flex h-8 min-w-8 items-center justify-center rounded-md px-2 font-footnote text-footnote ${p === page ? "bg-primary-container text-on-primary-container" : "text-on-surface hover:bg-surface-container-high"}`}>
              {p}
            </Link>
          </span>
        ))}
        <Link aria-label="Next page" href={href(Math.min(totalPages, page + 1))} aria-disabled={page >= totalPages} className={`flex h-8 w-8 items-center justify-center rounded-md border border-outline-variant ${page >= totalPages ? "pointer-events-none opacity-40" : "hover:bg-surface-container-high"}`}>
          <span className="material-symbols-outlined text-[18px]">chevron_right</span>
        </Link>
      </div>
    </nav>
  );
}
