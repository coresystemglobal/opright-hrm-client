// Stitch screen "Payroll Reports", backed by /api/v1/payroll/reports/summary.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession, isHrRole, serverApiOr } from "@/lib/server/api";
import { fmtMoney } from "@/lib/format";
import { BarList, ColumnChart } from "@/components/charts/Charts";
import { DownloadCsv } from "@/components/ui/DownloadCsv";
import { Card, EmptyState, Page, PageHeader, secondaryButton } from "@/components/ui/kit";
import { CountUp } from "@/components/motion/CountUp";

export const metadata: Metadata = { title: "Payroll reports" };

type Summary = {
  year: number;
  currency: string;
  totals: { gross: number; deductions: number; net: number; runs: number };
  monthly: { month: number; gross: number; deductions: number; net: number; employees: number }[];
  byDepartment: { department: string; gross: number; net: number }[];
};
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default async function PayrollReportsPage({ searchParams }: PageProps<"/payroll/reports">) {
  const session = await getSession();
  if (!isHrRole(session.user.role)) redirect("/payroll/payslips");
  const { year: y } = await searchParams;
  const year = Number(y) || new Date().getUTCFullYear();
  const raw = await serverApiOr<any>(`api/v1/reports/payroll-summary?year=${year}`, null);
  const monthly = (raw?.monthlyBreakdown ?? []).map((m: any) => ({
    month: m.month,
    gross: m.gross,
    deductions: m.deductions,
    net: m.net,
    employees: m.employeeCount ?? 0,
  }));
  const totals = {
    gross: raw?.totals?.gross ?? monthly.reduce((sum: number, m: any) => sum + m.gross, 0),
    deductions: raw?.totals?.deductions ?? monthly.reduce((sum: number, m: any) => sum + m.deductions, 0),
    net: raw?.totals?.net ?? monthly.reduce((sum: number, m: any) => sum + m.net, 0),
    runs: monthly.length,
  };
  const s: Summary = {
    year,
    currency: raw?.currency ?? "NGN",
    totals,
    monthly,
    byDepartment: raw?.byDepartment ?? [],
  };
  const paidMonths = s.monthly.filter((m) => m.gross > 0);

  return (
    <Page>
      <PageHeader
        title="Payroll Reports"
        subtitle="Cost of paid payroll runs, by month and department."
        actions={
          <>
            {[year - 1, year].map((yr) => (
              <Link key={yr} href={`?year=${yr}`} className={`rounded-lg px-md py-2 font-headline text-footnote ${yr === year ? "bg-primary-container text-on-primary-container" : "bg-surface-container-high text-on-surface-variant hover:bg-surface-variant"}`}>
                {yr}
              </Link>
            ))}
            <DownloadCsv
              filename={`payroll-summary-${year}.csv`}
              header={["Month", "Gross", "Deductions", "Net", "Employees"]}
              rows={paidMonths.map((m) => [MONTHS[m.month - 1], m.gross, m.deductions, m.net, m.employees])}
              className={secondaryButton}
              label="Export"
            />
          </>
        }
      />
      {!s.totals.runs ? (
        <EmptyState icon="insert_chart" title={`No paid payroll in ${year}`} body="Reports cover runs that have been marked as paid." action={{ label: "Run payroll", href: "/payroll" }} />
      ) : (
        <>
          <div className="mb-lg grid grid-cols-1 gap-gutter md:grid-cols-3">
            {[
              { label: "Gross pay", value: s.totals.gross, tone: "text-on-surface" },
              { label: "Total deductions", value: s.totals.deductions, tone: "text-error" },
              { label: "Net pay", value: s.totals.net, tone: "text-primary" },
            ].map((k) => (
              <div key={k.label} className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
                <p className="font-footnote text-footnote font-semibold uppercase tracking-wide text-on-surface-variant">{k.label}</p>
                <p className={`font-title-1 text-title-1 ${k.tone}`}>
                  <CountUp value={fmtMoney(k.value, s.currency)} />
                </p>
                <p className="font-footnote text-footnote text-on-surface-variant">{s.totals.runs} paid run{s.totals.runs === 1 ? "" : "s"} in {year}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-gutter lg:grid-cols-2">
            <Card title="Gross pay by month" className="p-md [&>header]:-mx-md [&>header]:-mt-md [&>header]:mb-md">
              <ColumnChart label={`Gross payroll by month, ${year}`} data={s.monthly.map((m) => ({ label: MONTHS[m.month - 1], value: m.gross }))} valueFormat={{ currency: s.currency }} />
            </Card>
            <Card title="Spend by department" className="p-md [&>header]:-mx-md [&>header]:-mt-md [&>header]:mb-md">
              <BarList label={`Gross payroll by department, ${year}`} data={s.byDepartment.map((d) => ({ label: d.department, value: d.gross }))} valueFormat={{ currency: s.currency }} />
            </Card>
          </div>
          <section className="mt-gutter overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow">
            <h2 className="border-b border-outline-variant/40 px-md py-sm font-headline text-headline text-on-surface">Department breakdown</h2>
            <table className="w-full text-left">
              <thead className="bg-surface-container-low font-footnote text-footnote text-on-surface-variant">
                <tr>
                  <th className="px-md py-sm font-semibold">Department</th>
                  <th className="px-md py-sm text-right font-semibold">Gross pay</th>
                  <th className="px-md py-sm text-right font-semibold">Net pay</th>
                  <th className="px-md py-sm text-right font-semibold">Share</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/40 font-body text-footnote tabular-nums text-on-surface">
                {s.byDepartment.map((d) => (
                  <tr key={d.department}>
                    <td className="px-md py-sm font-headline">{d.department}</td>
                    <td className="px-md py-sm text-right">{fmtMoney(d.gross, s.currency)}</td>
                    <td className="px-md py-sm text-right text-primary">{fmtMoney(d.net, s.currency)}</td>
                    <td className="px-md py-sm text-right">{Math.round((d.gross / s.totals.gross) * 100)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </Page>
  );
}
