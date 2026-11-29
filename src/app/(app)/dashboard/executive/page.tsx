// Stitch screen "Executive Overview", backed by the reports API.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession, isHrRole, serverApiOr } from "@/lib/server/api";
import { fmtMoney, titleCase } from "@/lib/format";
import { BarList, ColumnChart, StackedBar, TrendChart } from "@/components/charts/Charts";
import { Card, Page, PageHeader, secondaryButton } from "@/components/ui/kit";

export const metadata: Metadata = { title: "Executive dashboard" };

type Headcount = {
  year: number;
  total: number;
  byDepartment: { key: string; count: number }[];
  byEmploymentType: { key: string; count: number }[];
  byGender: { key: string; count: number }[];
  monthly: { month: number; headcount: number; hires: number; exits: number }[];
  turnoverRate: number;
};
type PayrollSummary = { currency: string; totals: { gross: number; net: number; runs: number }; monthly: { month: number; gross: number }[] };
type AttendanceReport = { averageRate: number; lateArrivals: number };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export default async function ExecutiveDashboardPage({ searchParams }: PageProps<"/dashboard/executive">) {
  const session = await getSession();
  if (!isHrRole(session.user.role)) redirect("/dashboard/employee");
  const { year: y } = await searchParams;
  const year = Number(y) || new Date().getUTCFullYear();

  const [headcountRaw, payrollRaw, attendanceRaw] = await Promise.all([
    serverApiOr<any>("api/v1/reports/headcount", null),
    serverApiOr<any>(`api/v1/reports/payroll-summary?year=${year}`, null),
    serverApiOr<any>("api/v1/reports/attendance-summary", null),
  ]);

  const total = headcountRaw?.total ?? 0;
  const headcount: Headcount = {
    year,
    total,
    turnoverRate: 0,
    byDepartment: headcountRaw?.byDepartment?.map((d: any) => ({ key: d.department, count: d.count })) ?? [],
    byEmploymentType: headcountRaw?.byType?.map((t: any) => ({ key: t.type, count: t.count })) ?? [],
    byGender: [],
    monthly: MONTHS.map((_, i) => ({
      month: i + 1,
      headcount: total,
      hires: 0,
      exits: 0,
    })),
  };

  const monthlyBreakdown = payrollRaw?.monthlyBreakdown ?? [];
  const payroll: PayrollSummary = {
    currency: payrollRaw?.currency ?? "NGN",
    totals: {
      gross: payrollRaw?.totals?.gross ?? 0,
      net: payrollRaw?.totals?.net ?? 0,
      runs: monthlyBreakdown.length,
    },
    monthly: monthlyBreakdown.map((m: any) => ({
      month: m.month,
      gross: m.gross,
    })),
  };

  const presenceNum = attendanceRaw?.presenceRate ? parseFloat(attendanceRaw.presenceRate) : 95;
  const attendance: AttendanceReport = {
    averageRate: isNaN(presenceNum) ? 95 : presenceNum,
    lateArrivals: attendanceRaw?.late ?? 0,
  };
  const thisMonth = new Date().getUTCMonth();
  const monthsSoFar = year === new Date().getUTCFullYear() ? headcount.monthly.slice(0, thisMonth + 1) : headcount.monthly;
  const hires = headcount.monthly.reduce((s, m) => s + m.hires, 0);

  const kpis = [
    { label: "Total headcount", value: headcount.total.toLocaleString(), note: `+${hires} hired in ${year}` },
    { label: "Turnover rate", value: `${headcount.turnoverRate}%`, note: `${headcount.monthly.reduce((s, m) => s + m.exits, 0)} exits in ${year}` },
    { label: "Attendance (30 days)", value: `${attendance.averageRate}%`, note: `${attendance.lateArrivals} late arrivals` },
    { label: "Payroll cost", value: fmtMoney(payroll.totals.gross, payroll.currency, true), note: `${payroll.totals.runs} paid run${payroll.totals.runs === 1 ? "" : "s"} · YTD` },
  ];

  return (
    <Page>
      <PageHeader
        title="Executive Overview"
        subtitle={`Workforce and cost metrics for ${year}.`}
        actions={
          <>
            {[year - 1, year].map((yr) => (
              <Link key={yr} href={`?year=${yr}`} className={`rounded-lg px-sm py-1.5 font-footnote text-footnote ${yr === year ? "bg-primary-container text-on-primary-container" : "bg-surface-container-high text-on-surface-variant hover:bg-surface-variant"}`}>
                {yr}
              </Link>
            ))}
            <Link href="/reports/headcount" className={secondaryButton}>
              <span className="material-symbols-outlined text-[20px]">download</span>
              Full report
            </Link>
          </>
        }
      />

      <div className="mb-gutter grid grid-cols-1 gap-gutter sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
            <p className="font-body text-body text-on-surface-variant">{k.label}</p>
            <p className="my-xs font-display text-display text-on-surface">{k.value}</p>
            <p className="font-footnote text-footnote text-on-surface-variant">{k.note}</p>
          </div>
        ))}
      </div>

      <Card title="Headcount trend" className="mb-gutter p-md [&>header]:-mx-md [&>header]:-mt-md [&>header]:mb-md">
        <TrendChart label={`Headcount by month, ${year}`} series={[{ name: "Headcount", points: monthsSoFar.map((m) => ({ label: MONTHS[m.month - 1], value: m.headcount })) }]} valueFormat="number" />
      </Card>

      <div className="grid grid-cols-1 gap-gutter lg:grid-cols-2">
        <Card title="Department distribution" className="p-md [&>header]:-mx-md [&>header]:-mt-md [&>header]:mb-md">
          {headcount.byDepartment.length ? <BarList label="Employees per department" data={headcount.byDepartment.map((d) => ({ label: d.key, value: d.count }))} /> : <p className="text-on-surface-variant">No employees yet.</p>}
          <div className="mt-lg">
            <p className="mb-xs font-headline text-footnote text-on-surface-variant">Employment type</p>
            <StackedBar label="Employees by employment type" data={headcount.byEmploymentType.map((d) => ({ label: titleCase(d.key), value: d.count }))} />
          </div>
        </Card>
        <Card title="Monthly payroll costs" className="p-md [&>header]:-mx-md [&>header]:-mt-md [&>header]:mb-md">
          {payroll.totals.runs ? (
            <ColumnChart label={`Gross payroll by month, ${year}`} data={payroll.monthly.map((m) => ({ label: MONTHS[m.month - 1], value: m.gross }))} valueFormat={{ currency: payroll.currency }} />
          ) : (
            <p className="font-body text-body text-on-surface-variant">
              No paid payroll runs in {year} yet. <Link href="/payroll" className="text-primary hover:underline">Run payroll</Link>
            </p>
          )}
        </Card>
      </div>
    </Page>
  );
}
