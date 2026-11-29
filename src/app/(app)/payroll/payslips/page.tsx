// Stitch screen "My Payslips", backed by /api/v1/payroll/payslips.
import type { Metadata } from "next";
import Link from "next/link";
import { serverApi, serverApiOr } from "@/lib/server/api";
import { fmtDate, fmtMoney } from "@/lib/format";
import type { Payslip } from "@/lib/types";
import { CountUp } from "@/components/motion/CountUp";
import { PrintButton } from "@/components/ui/PrintButton";
import { EmptyState, Page, PageHeader, StatusChip, primaryButton, secondaryButton } from "@/components/ui/kit";

export const metadata: Metadata = { title: "My payslips" };

export default async function MyPayslipsPage({ searchParams }: PageProps<"/payroll/payslips">) {
  const { year: y, id } = await searchParams;
  const year = Number(y) || new Date().getUTCFullYear();
  const slips = await serverApiOr<Payslip[] | null>(`api/v1/payroll/payslips/me?year=${year}`, null);
  if (!slips) {
    return (
      <Page>
        <EmptyState icon="badge" title="No employee profile" body="Payslips need an employee record linked to your login." />
      </Page>
    );
  }
  const selectedId = typeof id === "string" ? id : slips[0]?.id;
  const slip = selectedId ? await serverApi<Payslip>(`api/v1/payroll/payslips/${selectedId}/detail`) : null;

  return (
    <Page>
      <PageHeader
        title="My Payslips"
        subtitle="View and download your pay history."
        actions={
          <div className="flex rounded-lg bg-surface-container-high p-0.5">
            {[year - 1, year].map((yr) => (
              <Link key={yr} href={`?year=${yr}`} className={`rounded-md px-md py-1 font-headline text-footnote ${yr === year ? "bg-surface-container-lowest text-primary shadow-sm" : "text-on-surface-variant"}`}>
                {yr}
              </Link>
            ))}
          </div>
        }
      />
      {!slips.length ? (
        <EmptyState icon="receipt_long" title={`No payslips for ${year}`} body="Payslips appear here once payroll has been paid." />
      ) : (
        <div className="grid grid-cols-1 gap-lg lg:grid-cols-[18rem_1fr]">
          <ul className="flex flex-col gap-sm print:hidden">
            {slips.map((s) => {
              const active = s.id === slip?.id;
              return (
                <li key={s.id}>
                  <Link href={`?year=${year}&id=${s.id}`} scroll={false} className={`block rounded-xl border p-md transition-all ${active ? "border-2 border-primary-container bg-surface-container-lowest shadow-sm" : "border-outline-variant/50 bg-surface-container-lowest hover:bg-surface-container-low"}`}>
                    <span className="flex items-center justify-between">
                      <span className="font-headline text-headline text-on-surface">{fmtDate(s.payrollRun.periodStart, { month: "long", year: "numeric" })}</span>
                      <StatusChip status="PAID" dot={false} />
                    </span>
                    <span className="block font-footnote text-footnote text-on-surface-variant">Paid on {fmtDate(s.payrollRun.payDate)}</span>
                    <span className={`mt-xs block font-title-3 text-title-3 ${active ? "text-primary" : "text-on-surface"}`}>{fmtMoney(s.netPay, s.currency)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          {slip && (
            <article data-print className="overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow">
              <div className="h-1.5 bg-gradient-to-r from-primary-container to-secondary-container" />
              <header className="flex flex-col justify-between gap-md p-lg sm:flex-row sm:items-start">
                <div>
                  <h2 className="font-title-2 text-title-2 text-on-surface">{fmtDate(slip.payrollRun.periodStart, { month: "long", year: "numeric" })} Payslip</h2>
                  <p className="font-footnote text-footnote text-on-surface-variant">
                    Pay period: {fmtDate(slip.payrollRun.periodStart, { day: "numeric", month: "short" })} – {fmtDate(slip.payrollRun.periodEnd)}
                  </p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="font-footnote text-[11px] uppercase tracking-wide text-on-surface-variant">Net pay</p>
                  <p className="font-display text-display text-primary">
                    <CountUp value={fmtMoney(slip.netPay, slip.currency)} />
                  </p>
                </div>
              </header>

              <div className="grid grid-cols-1 gap-lg px-lg md:grid-cols-2">
                {[
                  { title: "Earnings", icon: "add_circle", tone: "text-success", lines: slip.earnings, total: Number(slip.grossPay), totalLabel: "Gross earnings", sign: "" },
                  { title: "Deductions", icon: "remove_circle", tone: "text-error", lines: slip.deductions, total: Number(slip.totalDeductions), totalLabel: "Total deductions", sign: "−" },
                ].map((col) => (
                  <section key={col.title}>
                    <h3 className="mb-sm flex items-center gap-xs font-headline text-headline text-on-surface">
                      <span className={`material-symbols-outlined ${col.tone}`}>{col.icon}</span>
                      {col.title}
                    </h3>
                    <dl className="rounded-lg bg-surface-container-low p-sm">
                      {col.lines.map((l) => (
                        <div key={l.code} className="flex justify-between gap-md py-1 font-body text-footnote">
                          <dt className="text-on-surface-variant">{l.name}</dt>
                          <dd className="tabular-nums text-on-surface">{col.sign}{fmtMoney(l.amount, slip.currency)}</dd>
                        </div>
                      ))}
                      {!col.lines.length && <p className="py-1 font-footnote text-footnote text-on-surface-variant">None</p>}
                      <div className="mt-xs flex justify-between gap-md border-t border-outline-variant/50 pt-xs font-headline text-footnote">
                        <dt className="text-on-surface">{col.totalLabel}</dt>
                        <dd className={`tabular-nums ${col.sign ? "text-error" : "text-on-surface"}`}>{col.sign}{fmtMoney(col.total, slip.currency)}</dd>
                      </div>
                    </dl>
                  </section>
                ))}
              </div>

              {slip.employee && (
                <dl className="mx-lg my-lg grid grid-cols-1 gap-md rounded-lg border border-outline-variant/40 p-md sm:grid-cols-3">
                  <div>
                    <dt className="font-footnote text-[11px] text-on-surface-variant">Employee ID</dt>
                    <dd className="font-headline text-footnote text-on-surface">{slip.employee.employeeNumber}</dd>
                  </div>
                  <div>
                    <dt className="font-footnote text-[11px] text-on-surface-variant">Department</dt>
                    <dd className="font-headline text-footnote text-on-surface">{slip.employee.department?.name ?? "—"}</dd>
                  </div>
                  <div>
                    <dt className="font-footnote text-[11px] text-on-surface-variant">Bank details</dt>
                    <dd className="font-headline text-footnote text-on-surface">
                      {slip.employee.bankDetails?.accountNumber ? `${slip.employee.bankDetails.bankName ?? "Bank"} •••• ${slip.employee.bankDetails.accountNumber.slice(-4)}` : "Not provided"}
                    </dd>
                  </div>
                </dl>
              )}
              <footer className="flex justify-end gap-sm border-t border-outline-variant/40 bg-surface-container-low px-lg py-sm print:hidden">
                <PrintButton className={secondaryButton} />
                <PrintButton label="Save as PDF" icon="download" className={primaryButton} />
              </footer>
            </article>
          )}
        </div>
      )}
    </Page>
  );
}
