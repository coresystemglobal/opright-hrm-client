"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FOOTER_NAV, MAIN_NAV, activeChild, isActive, navFor, type NavSection } from "./nav";
import { useSession } from "./SessionContext";

export function Sidebar({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  const pathname = usePathname();
  const { role } = useSession();
  const main = navFor(MAIN_NAV, role);
  const footer = navFor(FOOTER_NAV, role);

  return (
    <nav
      aria-label="Main"
      className={`fixed left-0 top-0 z-50 flex h-screen w-[280px] flex-col border-r border-outline-variant bg-surface px-md py-lg transition-transform duration-200 md:translate-x-0 ${
        open ? "translate-x-0 shadow-level-3" : "-translate-x-full"
      }`}
    >
      <Link href={main[0]?.href ?? "/dashboard"} onClick={onNavigate} className="mb-xl flex items-center gap-md pl-sm">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-container text-on-primary-container">
          <span className="material-symbols-outlined fill text-title-3">corporate_fare</span>
        </div>
        <div>
          <p className="font-title-3 text-title-3 font-bold text-primary">Opright HRM</p>
          <p className="font-footnote text-footnote text-on-surface-variant">Manage people</p>
        </div>
      </Link>

      <ul className="-mr-sm flex flex-1 flex-col gap-xs overflow-y-auto pr-sm">
        {main.map((s) => (
          <NavItem key={s.href} section={s} pathname={pathname} onNavigate={onNavigate} />
        ))}
      </ul>

      <ul className="mt-auto flex flex-col gap-xs border-t border-outline-variant/50 pt-md">
        {footer.map((s) => (
          <NavItem key={s.href} section={s} pathname={pathname} onNavigate={onNavigate} />
        ))}
      </ul>
    </nav>
  );
}

function NavItem({ section, pathname, onNavigate }: { section: NavSection; pathname: string; onNavigate: () => void }) {
  const active = isActive(pathname, section.match);
  const current = section.children ? activeChild(pathname, section.children) : undefined;

  return (
    <li>
      <Link
        href={section.href}
        onClick={onNavigate}
        aria-current={active && !section.children ? "page" : undefined}
        className={`group relative flex items-center gap-md rounded-lg px-md py-sm transition-colors hover:bg-surface-container-high ${
          active ? "bg-secondary-container/20 font-headline text-primary" : "font-body text-on-surface-variant"
        }`}
      >
        <span
          aria-hidden
          className={`absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-primary-container transition-all duration-300 ${
            active ? "opacity-100" : "scale-y-0 opacity-0"
          }`}
        />
        <span className={`material-symbols-outlined transition-transform duration-200 group-hover:scale-110 ${active ? "fill" : ""}`}>{section.icon}</span>
        {section.label}
      </Link>
      {active && section.children && (
        <ul className="page-enter mb-xs ml-[28px] mt-xs flex flex-col border-l border-outline-variant/60 pl-md">
          {section.children.map((c) => (
            <li key={c.href}>
              <Link
                href={c.href}
                onClick={onNavigate}
                aria-current={current === c.href ? "page" : undefined}
                className={`block rounded-md px-sm py-1.5 font-footnote text-footnote transition-colors hover:text-on-surface ${
                  current === c.href ? "font-semibold text-primary" : "text-on-surface-variant"
                }`}
              >
                {c.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
