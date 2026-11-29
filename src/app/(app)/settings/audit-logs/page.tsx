// Stitch screen "Audit Logs", backed by /api/v1/audit-logs.
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession, isHrRole, serverApi } from "@/lib/server/api";
import { describeActivity } from "@/lib/activity";
import { fmtDate, fullName, titleCase } from "@/lib/format";
import type { AuditEntry, Paged } from "@/lib/types";
import { Avatar } from "@/components/ui/Avatar";
import { DownloadCsv } from "@/components/ui/DownloadCsv";
import { EmptyState, Page, PageHeader, inputClass, secondaryButton } from "@/components/ui/kit";
import { Pagination } from "@/components/people/DirectoryControls";

export const metadata: Metadata = { title: "Audit logs" };

const RANGES: Record<string, number> = { "7": 7, "30": 30, "90": 90 };
const daysAgoIso = (days: number) => new Date(Date.now() - days * 864e5).toISOString();
const MODULES = ["employee", "leave_request", "leave_type", "payroll_run", "payroll_config", "attendance", "review_cycle", "benefit_enrollment", "integration", "api_key", "webhook", "user"];

export default async function AuditLogsPage({ searchParams }: PageProps<"/settings/audit-logs">) {
  const session = await getSession();
  if (!isHrRole(session.user.role)) redirect("/dashboard");
  const sp = await searchParams;
  const range = typeof sp.range === "string" && RANGES[sp.range] ? sp.range : "30";
  const moduleFilter = typeof sp.module === "string" ? sp.module : "";
  const page = Number(sp.page) || 1;
  const from = daysAgoIso(RANGES[range]);
  const data = await serverApi<Paged<AuditEntry>>(`api/v1/settings/audit-logs?page=${page}&limit=25&startDate=${from}${moduleFilter ? `&entityType=${moduleFilter}` : ""}`);

  return (
    <Page>
      <PageHeader
        title="Audit Logs"
        subtitle="Track configuration changes, approvals and security events."
        actions={
          <DownloadCsv
            filename={`audit-log-${new Date().toISOString().slice(0, 10)}.csv`}
            header={["Timestamp", "User", "Action", "Module", "Entity"]}
            rows={data.data.map((a) => [a.createdAt, a.actor ? `${fullName(a.actor)} <${a.actor.email}>` : "System / API key", a.action, a.entityType, a.entityId])}
            className={secondaryButton}
            label="Export"
          />
        }
      />
      <form action="" className="mb-md flex flex-wrap items-end gap-sm rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
        <label className="flex flex-col gap-xs">
          <span className="font-footnote text-[12px] font-semibold uppercase tracking-wide text-on-surface-variant">Date range</span>
          <select name="range" defaultValue={range} className={inputClass}>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
        </label>
        <label className="flex flex-col gap-xs">
          <span className="font-footnote text-[12px] font-semibold uppercase tracking-wide text-on-surface-variant">Module</span>
          <select name="module" defaultValue={moduleFilter} className={inputClass}>
            <option value="">All modules</option>
            {MODULES.map((m) => <option key={m} value={m}>{titleCase(m)}</option>)}
          </select>
        </label>
        <button type="submit" className="rounded-lg bg-primary-container px-md py-2 font-headline text-footnote text-on-primary-container">Apply</button>
      </form>
      <section className="overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow">
        {data.data.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-surface-container-low font-footnote text-footnote text-on-surface-variant">
                <tr>
                  <th className="px-md py-sm font-semibold">Timestamp</th>
                  <th className="px-md py-sm font-semibold">User</th>
                  <th className="px-md py-sm font-semibold">Action</th>
                  <th className="px-md py-sm font-semibold">Module</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/40 font-body text-footnote text-on-surface">
                {data.data.map((a) => {
                  const d = describeActivity(a.action);
                  return (
                    <tr key={a.id}>
                      <td className="whitespace-nowrap px-md py-sm font-mono text-[12px] text-on-surface-variant">{fmtDate(a.createdAt, { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })}</td>
                      <td className="px-md py-sm">
                        {a.actor ? (
                          <span className="flex items-center gap-xs"><Avatar src={a.actor.avatarUrl} firstName={a.actor.firstName} lastName={a.actor.lastName} size={24} />{fullName(a.actor)}</span>
                        ) : (
                          <span className="flex items-center gap-xs text-on-surface-variant"><span className="material-symbols-outlined text-[18px]">key</span>API key / system</span>
                        )}
                      </td>
                      <td className="px-md py-sm">
                        <span className="flex items-center gap-xs"><span className={`flex h-6 w-6 items-center justify-center rounded-full ${d.tint}`}><span className="material-symbols-outlined text-[14px]">{d.icon}</span></span>{d.text.charAt(0).toUpperCase() + d.text.slice(1)}</span>
                      </td>
                      <td className="px-md py-sm text-on-surface-variant">{titleCase(a.entityType)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon="history" title="No activity in this period" body="Try a wider date range or another module." />
        )}
        {data.meta.totalPages > 1 && <div className="border-t border-outline-variant/40"><Pagination {...data.meta} noun="entries" /></div>}
      </section>
    </Page>
  );
}
