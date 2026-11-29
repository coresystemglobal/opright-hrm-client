// Stitch screen "Organization Settings", backed by /api/v1/organizations/current.
import type { Metadata } from "next";
import Link from "next/link";
import { getSession, isHrRole, serverApi } from "@/lib/server/api";
import { Page, PageHeader } from "@/components/ui/kit";
import { OrganizationForm, type Org } from "@/components/settings/OrganizationForm";

export const metadata: Metadata = { title: "Organization settings" };

export default async function OrganizationSettingsPage() {
  const [session, org] = await Promise.all([getSession(), serverApi<Org>("api/v1/organizations/me")]);
  const userCount = (org as any).userCount ?? org._count?.users ?? 0;
  const shortcuts = [
    { href: "/settings/users", icon: "manage_accounts", label: "Users & roles", note: `${userCount} logins` },
    { href: "/leave/policies", icon: "event_note", label: "Leave policies", note: "Entitlements & holidays" },
    { href: "/payroll/settings", icon: "payments", label: "Payroll", note: "Components & tax" },
    { href: "/settings/integrations", icon: "hub", label: "Integrations", note: "Slack, Teams, API" },
    { href: "/settings/audit-logs", icon: "history", label: "Audit logs", note: "Who changed what" },
  ];
  return (
    <Page>
      <PageHeader title="Organization Settings" subtitle="Manage your company's profile, branding and working hours." />
      <div className="grid grid-cols-1 gap-lg lg:grid-cols-[1fr_16rem]">
        <OrganizationForm org={org} canEdit={isHrRole(session.user.role)} />
        <aside className="flex h-max flex-col gap-xs rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-sm card-shadow">
          {shortcuts.map((s) => (
            <Link key={s.href} href={s.href} className="flex items-center gap-sm rounded-lg p-sm hover:bg-surface-container-low">
              <span className="material-symbols-outlined text-primary">{s.icon}</span>
              <span>
                <span className="block font-headline text-footnote text-on-surface">{s.label}</span>
                <span className="block font-footnote text-[12px] text-on-surface-variant">{s.note}</span>
              </span>
            </Link>
          ))}
        </aside>
      </div>
    </Page>
  );
}
