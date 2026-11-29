import Link from "next/link";

const TABS = [
  { href: "/leave", label: "Overview" },
  { href: "/leave/my", label: "My Leave" },
  { href: "/leave/calendar", label: "Team Calendar" },
  { href: "/leave/policies", label: "Policies" },
];

export function LeaveTabs({ active }: { active: string }) {
  return (
    <nav className="mb-lg flex gap-lg overflow-x-auto border-b border-outline-variant/60" aria-label="Leave sections">
      {TABS.map((t) => (
        <Link key={t.href} href={t.href} aria-current={active === t.href ? "page" : undefined} className={`relative whitespace-nowrap pb-sm font-headline text-headline transition-colors ${active === t.href ? "text-primary" : "text-on-surface-variant hover:text-on-surface"}`}>
          {t.label}
          {active === t.href && <span className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-primary" />}
        </Link>
      ))}
    </nav>
  );
}
