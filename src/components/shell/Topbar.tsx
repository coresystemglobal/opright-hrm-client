"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ThemeToggle } from "./ThemeToggle";
import { useSession } from "./SessionContext";
import { Avatar } from "../ui/Avatar";

export function Topbar({ onMenu, unread }: { onMenu: () => void; unread: number }) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-outline-variant/30 bg-surface/80 px-margin-mobile shadow-sm backdrop-blur-md md:px-margin-desktop">
      <div className="flex flex-1 items-center gap-md">
        <button
          type="button"
          onClick={onMenu}
          aria-label="Open navigation"
          className="rounded-lg p-sm text-on-surface-variant transition-all hover:bg-surface-container-high hover:text-primary md:hidden"
        >
          <span className="material-symbols-outlined">menu</span>
        </button>
        <form
          role="search"
          className="relative hidden w-full max-w-[28rem] rounded-lg focus-within:ring-2 focus-within:ring-primary md:block"
          onSubmit={(e) => {
            e.preventDefault();
            if (query.trim()) router.push(`/people?q=${encodeURIComponent(query.trim())}`);
          }}
        >
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">search</span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search"
            placeholder="Search employees, files, settings..."
            className="w-full rounded-lg border border-outline-variant bg-surface-container-low py-2 pl-10 pr-4 font-body text-body text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none focus:ring-0"
          />
        </form>
      </div>
      <div className="flex items-center gap-xs md:gap-md">
        <Link
          href="/assistant"
          aria-label="AI assistant"
          className="rounded-full p-sm text-on-surface-variant transition-all hover:bg-surface-container-high hover:text-primary"
        >
          <span className="material-symbols-outlined">auto_awesome</span>
        </Link>
        <Link
          href="/notifications"
          aria-label={unread ? `Notifications (${unread} unread)` : "Notifications"}
          className="relative rounded-full p-sm text-on-surface-variant transition-all hover:bg-surface-container-high hover:text-primary"
        >
          <span className="material-symbols-outlined">notifications</span>
          {unread > 0 && (
            <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-error px-1 text-[10px] font-semibold leading-none text-on-error">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </Link>
        <ThemeToggle />
        <UserMenu />
      </div>
    </header>
  );
}

function UserMenu() {
  const router = useRouter();
  const session = useSession();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  async function signOut() {
    setBusy(true);
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    router.replace("/login");
    router.refresh();
  }

  return (
    <div ref={ref} className="relative ml-sm">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        onClick={() => setOpen((v) => !v)}
        className="h-8 w-8 overflow-hidden rounded-full border border-outline-variant transition-all hover:ring-2 hover:ring-primary"
      >
        <Avatar src={session.avatarUrl} firstName={session.firstName} lastName={session.lastName} size={32} />
      </button>
      {open && (
        <div role="menu" className="toast-in absolute right-0 mt-sm w-64 overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest py-xs shadow-level-2">
          <div className="border-b border-outline-variant/50 px-md pb-sm pt-xs">
            <p className="font-headline text-headline text-on-surface">{session.firstName} {session.lastName}</p>
            <p className="truncate font-footnote text-footnote text-on-surface-variant">{session.jobTitle ?? session.email}</p>
            <span className="mt-xs inline-block rounded-full bg-primary-fixed px-sm py-[1px] text-[11px] font-semibold text-on-primary-fixed">{session.role.replace("_", " ")}</span>
          </div>
          <MenuLink href={session.employeeId ? `/people/${session.employeeId}` : "/dashboard/employee"} icon="person" label="My profile" onClick={() => setOpen(false)} />
          <MenuLink href="/dashboard/employee" icon="space_dashboard" label="My dashboard" onClick={() => setOpen(false)} />
          <MenuLink href="/settings" icon="settings" label="Settings" onClick={() => setOpen(false)} />
          <div className="my-xs border-t border-outline-variant/50" />
          <button
            role="menuitem"
            type="button"
            disabled={busy}
            onClick={signOut}
            className="flex w-full items-center gap-md px-md py-sm text-left font-body text-body text-error hover:bg-surface-container-high disabled:opacity-60"
          >
            <span className="material-symbols-outlined">logout</span>
            {busy ? "Signing out…" : "Sign out"}
          </button>
        </div>
      )}
    </div>
  );
}

function MenuLink({ href, icon, label, onClick }: { href: string; icon: string; label: string; onClick: () => void }) {
  return (
    <Link
      role="menuitem"
      href={href}
      onClick={onClick}
      className="flex items-center gap-md px-md py-sm font-body text-body text-on-surface hover:bg-surface-container-high"
    >
      <span className="material-symbols-outlined text-on-surface-variant">{icon}</span>
      {label}
    </Link>
  );
}
