// Stitch screen "My Leave", backed by /api/v1/leave.
import type { Metadata } from "next";
import Link from "next/link";
import { serverApi, serverApiOr } from "@/lib/server/api";
import type { LeaveBalance, LeaveRequest } from "@/lib/types";
import { EmptyState, Page, PageHeader, ProgressRing, primaryButton } from "@/components/ui/kit";
import { LeaveTabs } from "@/components/leave/LeaveTabs";
import { LeaveRequestsTable } from "@/components/leave/LeaveRequestsTable";

export const metadata: Metadata = { title: "My leave" };

export default async function MyLeavePage({ searchParams }: PageProps<"/leave/my">) {
  const { status } = await searchParams;
  const balances = await serverApiOr<LeaveBalance[] | null>("api/v1/leave/balances", null);
  const filter = typeof status === "string" ? status : "";
  const requests = balances ? await serverApi<LeaveRequest[]>(`api/v1/leave/requests${filter ? `?status=${filter}` : ""}`) : [];

  return (
    <Page>
      <PageHeader
        title="My Leave"
        subtitle="Track your balances, upcoming time off and history."
        actions={
          <Link href="/leave/request" className={primaryButton}>
            <span className="material-symbols-outlined">add</span>
            Request Leave
          </Link>
        }
      />
      <LeaveTabs active="/leave/my" />
      {!balances ? (
        <EmptyState icon="badge" title="No employee profile" body="Leave needs an employee record linked to your login." />
      ) : (
        <>
          <div className="mb-lg grid grid-cols-1 gap-md sm:grid-cols-2 lg:grid-cols-5">
            {balances.map((b) => {
              const total = b.entitled + b.carriedOver;
              return (
                <div key={b.leaveType.id} className="flex flex-col items-center rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md text-center card-shadow">
                  <p className="mb-sm font-headline text-headline text-on-surface">{b.leaveType.name}</p>
                  <ProgressRing value={total ? (b.available / total) * 100 : 0} size={96} color={b.leaveType.color ?? "var(--color-primary-container)"}>
                    <span className="font-title-2 text-title-2 text-on-surface">{b.available}</span>
                    <span className="font-footnote text-[11px] text-on-surface-variant">days left</span>
                  </ProgressRing>
                  <div className="mt-sm flex w-full justify-between font-footnote text-[12px] text-on-surface-variant">
                    <span>Used: {b.used}</span>
                    {b.pending > 0 && <span className="text-warning">Pending: {b.pending}</span>}
                    <span>Total: {total}</span>
                  </div>
                  <Link href="/leave/request" className="mt-sm w-full rounded-lg bg-surface-container-high py-1.5 font-headline text-footnote text-primary transition-colors hover:bg-surface-variant">
                    Request
                  </Link>
                </div>
              );
            })}
          </div>

          <section className="overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow">
            <header className="flex flex-wrap items-center justify-between gap-sm border-b border-outline-variant/40 px-md py-sm">
              <h2 className="font-headline text-headline text-on-surface">Requests</h2>
              <div className="flex gap-xs">
                {["", "PENDING", "APPROVED", "REJECTED", "CANCELLED"].map((s) => (
                  <Link key={s} href={s ? `?status=${s}` : "?"} className={`rounded-full px-3 py-1 font-footnote text-footnote ${filter === s ? "bg-primary-container text-on-primary-container" : "bg-surface-container-high text-on-surface-variant hover:bg-surface-variant"}`}>
                    {s ? s.charAt(0) + s.slice(1).toLowerCase() : "All"}
                  </Link>
                ))}
              </div>
            </header>
            <LeaveRequestsTable requests={requests} />
          </section>
        </>
      )}
    </Page>
  );
}
