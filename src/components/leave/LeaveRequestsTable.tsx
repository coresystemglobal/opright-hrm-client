import type { LeaveRequest } from "@/lib/types";
import { fmtRange } from "@/lib/format";
import { ActionButton } from "@/components/ui/ActionButton";
import { EmptyState, StatusChip, ghostButton } from "@/components/ui/kit";

/** The employee's own requests, with cancel for pending or not-yet-started leave. */
export function LeaveRequestsTable({ requests, limit }: { requests: LeaveRequest[]; limit?: number }) {
  const today = new Date().toISOString().slice(0, 10);
  const rows = limit ? requests.slice(0, limit) : requests;
  if (!rows.length) return <EmptyState icon="beach_access" title="No leave requests yet" body="Time off you request will show up here." action={{ label: "Request Leave", href: "/leave/request" }} />;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead className="bg-surface-container-low font-footnote text-footnote text-on-surface-variant">
          <tr>
            <th className="px-md py-sm font-semibold">Type</th>
            <th className="px-md py-sm font-semibold">Dates</th>
            <th className="px-md py-sm font-semibold">Days</th>
            <th className="px-md py-sm font-semibold">Status</th>
            <th className="px-md py-sm" />
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant/40 font-body text-footnote text-on-surface">
          {rows.map((r) => {
            const cancellable = r.status === "PENDING" || (r.status === "APPROVED" && r.startDate.slice(0, 10) > today);
            return (
              <tr key={r.id}>
                <td className="px-md py-sm">
                  <span className="flex items-center gap-sm">
                    <span className="h-2 w-2 rounded-full" style={{ background: r.leaveType.color ?? "var(--color-primary)" }} />
                    {r.leaveType.name}
                  </span>
                </td>
                <td className="px-md py-sm">
                  {fmtRange(r.startDate, r.endDate)}
                  {r.reason && <span className="block font-footnote text-[12px] text-on-surface-variant">{r.reason}</span>}
                </td>
                <td className="px-md py-sm tabular-nums">{r.days}</td>
                <td className="px-md py-sm">
                  <StatusChip status={r.status} />
                  {r.decisionNote && <span className="mt-0.5 block font-footnote text-[12px] text-on-surface-variant">“{r.decisionNote}”</span>}
                </td>
                <td className="px-md py-sm text-right">
                  {cancellable && (
                    <ActionButton path={`api/v1/leave/requests/${r.id}`} method="DELETE" confirm="Cancel this request?" success="Request cancelled" className={`${ghostButton} text-error`}>
                      Cancel
                    </ActionButton>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
