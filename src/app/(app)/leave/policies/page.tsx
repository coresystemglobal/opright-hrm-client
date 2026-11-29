// Stitch screen "Leave Policies", backed by /api/v1/leave-types and /api/v1/public-holidays.
import type { Metadata } from "next";
import Link from "next/link";
import { getSession, isHrRole, serverApi } from "@/lib/server/api";
import type { Holiday, LeaveType } from "@/lib/types";
import { Page, PageHeader, StatusChip } from "@/components/ui/kit";
import { LeaveTabs } from "@/components/leave/LeaveTabs";
import { HolidaysEditor, PolicyEditor } from "@/components/leave/PolicyEditor";

export const metadata: Metadata = { title: "Leave policies" };

export default async function LeavePoliciesPage({ searchParams }: PageProps<"/leave/policies">) {
  const { type: selected } = await searchParams;
  const session = await getSession();
  const canEdit = isHrRole(session.user.role);
  const [types, holidays] = await Promise.all([
    serverApi<LeaveType[]>("api/v1/leave-types"),
    serverApi<Holiday[]>("api/v1/public-holidays"),
  ]);
  const creating = selected === "new" && canEdit;
  const current = creating ? null : types.find((t) => t.id === selected) ?? types[0] ?? null;

  return (
    <Page>
      <PageHeader title="Leave Policies" subtitle={canEdit ? "Configure the rules, entitlements and approval for each leave type." : "How each type of leave works in your organization."} />
      <LeaveTabs active="/leave/policies" />
      <div className="grid grid-cols-1 gap-lg lg:grid-cols-[18rem_1fr]">
        <aside className="flex flex-col gap-lg">
          <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-sm card-shadow">
            <div className="mb-xs flex items-center justify-between px-sm pt-xs">
              <h2 className="font-headline text-headline text-on-surface">Policy Types</h2>
              {canEdit && (
                <Link href="?type=new" aria-label="New leave type" className="rounded-full p-1 text-primary hover:bg-surface-container-high">
                  <span className="material-symbols-outlined">add</span>
                </Link>
              )}
            </div>
            <ul className="flex flex-col gap-xs">
              {types.map((t) => {
                const active = !creating && current?.id === t.id;
                return (
                  <li key={t.id}>
                    <Link href={`?type=${t.id}`} className={`block rounded-lg border-l-4 px-sm py-xs transition-colors ${active ? "bg-primary-fixed/40" : "border-transparent hover:bg-surface-container-low"}`} style={active ? { borderColor: t.color ?? "var(--color-primary)" } : undefined}>
                      <span className="flex items-center justify-between gap-xs">
                        <span className="font-headline text-footnote text-on-surface">{t.name}</span>
                        {!t.isActive && <StatusChip status="DISCONNECTED" label="Inactive" dot={false} />}
                      </span>
                      <span className="block font-footnote text-[12px] text-on-surface-variant">
                        {t.annualAllowance} days/year · {t.isPaid ? "Paid" : "Unpaid"}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
          <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
            <h2 className="mb-sm flex items-center gap-xs font-headline text-headline text-on-surface">
              <span className="material-symbols-outlined text-tertiary">celebration</span>Public Holidays
            </h2>
            <HolidaysEditor holidays={holidays} canEdit={canEdit} />
          </section>
        </aside>
        <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg card-shadow">
          {current || creating ? <PolicyEditor type={current} canEdit={canEdit} /> : <p className="text-on-surface-variant">No leave types yet.</p>}
        </section>
      </div>
    </Page>
  );
}
