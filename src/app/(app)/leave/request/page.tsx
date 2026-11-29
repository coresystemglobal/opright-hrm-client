// Stitch screen "New Leave Request", backed by /api/v1/leave.
import type { Metadata } from "next";
import { serverApi, serverApiOr } from "@/lib/server/api";
import type { Holiday, LeaveBalance } from "@/lib/types";
import { EmptyState, Page, PageHeader } from "@/components/ui/kit";
import { RequestLeaveForm } from "@/components/leave/RequestLeaveForm";

export const metadata: Metadata = { title: "Request leave" };

export default async function RequestLeavePage() {
  const year = new Date().getUTCFullYear();
  const balances = await serverApiOr<LeaveBalance[] | null>("api/v1/leave/balances", null);
  if (!balances) {
    return (
      <Page>
        <EmptyState icon="badge" title="No employee profile" body="Requesting leave needs an employee record linked to your login." />
      </Page>
    );
  }
  const [thisYear, nextYear] = await Promise.all([serverApi<Holiday[]>(`api/v1/public-holidays?year=${year}`), serverApi<Holiday[]>(`api/v1/public-holidays?year=${year + 1}`)]);
  return (
    <Page>
      <PageHeader title="New Leave Request" subtitle="Weekends and public holidays aren't counted. Your manager is notified when you submit." />
      <div className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg card-shadow">
        <RequestLeaveForm balances={balances} holidays={[...thisYear, ...nextYear]} />
      </div>
    </Page>
  );
}
