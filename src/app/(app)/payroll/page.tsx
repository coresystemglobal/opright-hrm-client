// Stitch screen "Run Payroll", backed by /api/v1/payroll/runs.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession, isHrRole, serverApi } from "@/lib/server/api";
import { fmtDate, fmtMoney, fullName } from "@/lib/format";
import type { PayrollRun, Payslip } from "@/lib/types";
import { Avatar } from "@/components/ui/Avatar";
import { ActionButton } from "@/components/ui/ActionButton";
import { DownloadCsv } from "@/components/ui/DownloadCsv";
import { EmptyState, Page, PageHeader, StatusChip, ghostButton, primaryButton, secondaryButton } from "@/components/ui/kit";
import { NewRunForm } from "@/components/payroll/NewRunForm";

export const metadata: Metadata = { title: "Run payroll" };

type RunDetail = PayrollRun & { payslips: (Payslip & { employee: NonNullable<Payslip["employee"]> })[] };

const STEPS = ["Select Period", "Review Calculations", "Approve", "Paid"];

export default async function RunPayrollPage({ searchParams }: PageProps<"/payroll">) {
  const session = await getSession();
  if (!isHrRole(session.user.role)) redirect("/payroll/payslips");
  const { run: runId, new: isNew } = await searchParams;
  const runs = await serverApi<PayrollRun[]>("api/v1/payroll/runs");
  const activeId = typeof runId === "string" ? runId : isNew ? undefined : runs.find((r) => r.status === "DRAFT" || r.status === "APPROVED")?.id;
  const run = activeId ? await serverApi<RunDetail>(`api/v1/payroll/runs/${activeId}`) : null;

  const step = !run ? 0 : run.status === "DRAFT" ? 1 : run.status === "APPROVED" ? 2 : run.status === "PAID" ? 3 : 1;
  const lastEnd = runs.filter((r) => r.status !== "CANCELLED").map((r) => r.periodEnd).sort().at(-1);
  const base = lastEnd ? new Date(new Date(lastEnd).getTime() + 864e5) : new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), 1));
  const defaultStart = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth(), 1)).toISOString().slice(0, 10);
  const defaultEnd = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + 1, 0)).toISOString().slice(0, 10);

  return (
    <Page wide>
      <PageHeader
        title="Run Payroll"
        actions={
          <>
            <Link href="/payroll/settings" className={secondaryButton}>
              <span className="material-symbols-outlined text-[20px]">tune</span>
              Settings
            </Link>
            <Link href="?new=1" className={primaryButton}>
              <span className="material-symbols-outlined">add</span>
              New run
            </Link>
          </>
        }
      />

      {/* Stepper */}
      <ol className="mb-lg flex items-center" aria-label="Payroll progress">
        {STEPS.map((label, i) => (
          <li key={label} className="flex flex-1 items-center last:flex-none">
            <span className="flex flex-col items-center gap-xs">
              <span className={`flex h-8 w-8 items-center justify-center rounded-full font-headline text-footnote transition-colors ${i < step || (i === 3 && step === 3) ? "bg-primary-container text-on-primary-container" : i === step ? "bg-primary-container text-on-primary-container ring-4 ring-primary-container/20" : "bg-surface-container-high text-on-surface-variant"}`}>
                {i < step || (i === 3 && step === 3) ? <span className="material-symbols-outlined text-[18px]">check</span> : i + 1}
              </span>
              <span className={`whitespace-nowrap font-footnote text-footnote ${i === step ? "font-semibold text-primary" : "text-on-surface-variant"}`}>{label}</span>
            </span>
            {i < STEPS.length - 1 && <span className={`mx-sm mb-6 h-[2px] flex-1 rounded-full ${i < step ? "bg-primary-container" : "bg-surface-container-high"}`} />}
          </li>
        ))}
      </ol>

      {!run ? (
        <section className="mb-lg max-w-[48rem] rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg card-shadow">
          <h2 className="mb-md font-title-3 text-title-3 text-on-surface">Select pay period</h2>
          <NewRunForm defaultStart={defaultStart} defaultEnd={defaultEnd} />
        </section>
      ) : (
        <div className="mb-lg grid grid-cols-1 gap-lg xl:grid-cols-[1fr_20rem]">
          <section className="overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow">
            <header className="flex items-center justify-between border-b border-outline-variant/40 px-md py-sm">
              <h2 className="font-headline text-headline text-on-surface">Employee Calculations</h2>
              <DownloadCsv
                filename={`payroll-${run.periodStart.slice(0, 7)}.csv`}
                header={["Employee", "Number", "Department", "Gross", "Deductions", "Net"]}
                rows={run.payslips.map((p) => [fullName(p.employee), p.employee.employeeNumber, p.employee.department?.name ?? "", p.grossPay, p.totalDeductions, p.netPay])}
              />
            </header>
            {run.payslips.length ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-surface-container-low font-footnote text-footnote text-on-surface-variant">
                    <tr>
                      <th className="px-md py-sm font-semibold">Employee</th>
                      <th className="px-md py-sm text-right font-semibold">Base</th>
                      <th className="px-md py-sm text-right font-semibold">Allowances</th>
                      <th className="px-md py-sm text-right font-semibold">Tax</th>
                      <th className="px-md py-sm text-right font-semibold">Other deductions</th>
                      <th className="px-md py-sm text-right font-semibold">Net pay</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-variant/40 font-body text-footnote tabular-nums text-on-surface">
                    {run.payslips.map((p) => {
                      const basic = p.earnings.find((e) => e.code === "BASIC")?.amount ?? 0;
                      const allowances = p.earnings.filter((e) => e.code !== "BASIC").reduce((s, e) => s + e.amount, 0);
                      const tax = p.deductions.find((d) => d.code === "PAYE" || d.code === "TAX")?.amount ?? 0;
                      const other = Number(p.totalDeductions) - tax;
                      return (
                        <tr key={p.id}>
                          <td className="px-md py-sm">
                            <span className="flex items-center gap-sm">
                              <Avatar src={p.employee.avatarUrl} firstName={p.employee.firstName} lastName={p.employee.lastName} size={32} />
                              <span>
                                <span className="block font-headline text-footnote text-on-surface">{fullName(p.employee)}</span>
                                <span className="block font-footnote text-[12px] text-on-surface-variant">{p.employee.department?.name ?? p.employee.jobTitle}</span>
                              </span>
                            </span>
                          </td>
                          <td className="px-md py-sm text-right">{fmtMoney(basic, run.currency)}</td>
                          <td className="px-md py-sm text-right text-success">{allowances ? `+${fmtMoney(allowances, run.currency)}` : "—"}</td>
                          <td className="px-md py-sm text-right text-error">{tax ? `−${fmtMoney(tax, run.currency)}` : "—"}</td>
                          <td className="px-md py-sm text-right text-error">{other ? `−${fmtMoney(other, run.currency)}` : "—"}</td>
                          <td className="px-md py-sm text-right font-semibold">{fmtMoney(p.netPay, run.currency)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState icon="person_off" title="No one to pay" body="No active employees with a base salary in this period. Set salaries on employee profiles, then recalculate." />
            )}
          </section>

          <aside className="flex flex-col gap-md rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline text-on-surface">Payroll Summary</h2>
              <StatusChip status={run.status} />
            </div>
            <dl className="flex flex-col gap-sm font-body text-footnote">
              {[
                ["Period", `${fmtDate(run.periodStart, { day: "numeric", month: "short" })} – ${fmtDate(run.periodEnd)}`],
                ["Pay date", fmtDate(run.payDate)],
                ["Employees", String(run.employeeCount)],
                ["Gross pay", fmtMoney(run.totalGross, run.currency)],
                ["Deductions", `−${fmtMoney(run.totalDeductions, run.currency)}`],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-md">
                  <dt className="text-on-surface-variant">{k}</dt>
                  <dd className="text-right text-on-surface">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="flex items-center justify-between border-t border-outline-variant/40 pt-sm">
              <span className="font-headline text-headline text-on-surface">Net to pay</span>
              <span className="font-title-2 text-title-2 text-primary">{fmtMoney(run.totalNet, run.currency)}</span>
            </div>
            {run.notes && <p className="rounded-lg bg-surface-container-low p-sm font-footnote text-footnote text-on-surface-variant">{run.notes}</p>}
            <div className="flex flex-col gap-sm">
              {run.status === "DRAFT" && (
                <>
                  <ActionButton path={`api/v1/payroll/runs/${run.id}/approve`} success="Payroll approved" className={`${primaryButton} w-full`} disabled={!run.employeeCount}>
                    Continue to Approval
                  </ActionButton>
                </>
              )}
              {run.status === "APPROVED" && (
                <ActionButton path={`api/v1/payroll/runs/${run.id}/mark-paid`} confirm="Mark as paid and notify employees?" success="Payroll paid. Employees can see their payslips." className={`${primaryButton} w-full`}>
                  <span className="material-symbols-outlined text-[18px]">payments</span>
                  Mark as paid
                </ActionButton>
              )}
              {(run.status === "DRAFT" || run.status === "APPROVED") && (
                <ActionButton path={`api/v1/payroll/runs/${run.id}/cancel`} confirm="Cancel this run?" success="Run cancelled" redirectTo="/payroll" className={`${ghostButton} w-full text-error`}>
                  Cancel run
                </ActionButton>
              )}
            </div>
          </aside>
        </div>
      )}

      <section className="overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow">
        <h2 className="border-b border-outline-variant/40 px-md py-sm font-headline text-headline text-on-surface">Run history</h2>
        {runs.length ? (
          <table className="w-full text-left">
            <thead className="bg-surface-container-low font-footnote text-footnote text-on-surface-variant">
              <tr>
                <th className="px-md py-sm font-semibold">Period</th>
                <th className="px-md py-sm font-semibold">Employees</th>
                <th className="px-md py-sm text-right font-semibold">Net</th>
                <th className="px-md py-sm font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/40 font-body text-footnote text-on-surface">
              {runs.map((r) => (
                <tr key={r.id} className={r.id === run?.id ? "bg-primary-fixed/20" : ""}>
                  <td className="px-md py-sm">
                    <Link href={`?run=${r.id}`} className="font-headline text-primary hover:underline">{fmtDate(r.periodStart, { month: "long", year: "numeric" })}</Link>
                  </td>
                  <td className="px-md py-sm tabular-nums">{r.employeeCount}</td>
                  <td className="px-md py-sm text-right tabular-nums">{fmtMoney(r.totalNet, r.currency)}</td>
                  <td className="px-md py-sm"><StatusChip status={r.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <EmptyState icon="payments" title="No payroll runs yet" body="Configure pay components and tax bands in Settings, then run your first payroll." action={{ label: "Payroll settings", href: "/payroll/settings" }} />
        )}
      </section>
    </Page>
  );
}
