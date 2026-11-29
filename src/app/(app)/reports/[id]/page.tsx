// Stitch screen "Report Viewer", backed by /api/v1/reports/*.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession, isHrRole, serverApiOr } from "@/lib/server/api";
import { fmtDay, titleCase } from "@/lib/format";
import { BarList, ColumnChart, StackedBar, TrendChart } from "@/components/charts/Charts";
import { DownloadCsv } from "@/components/ui/DownloadCsv";
import { Card, Page, PageHeader, secondaryButton } from "@/components/ui/kit";

export const metadata: Metadata = { title: "Report" };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
type Tally = { key: string; count: number }[];
type Headcount = { year: number; total: number; byDepartment: Tally; byStatus: Tally; byEmploymentType: Tally; byGender: Tally; monthly: { month: number; headcount: number; hires: number; exits: number }[]; turnoverRate: number };
type Attendance = { from: string; to: string; headcount: number; averageRate: number; lateArrivals: number; daily: { date: string; present: number; late: number; rate: number }[] };
type Leave = { year: number; totalDays: number; byType: { key: string; days: number }[]; byDepartment: { key: string; days: number }[]; monthly: { month: number; days: number }[] };

const cardCls = "p-md [&>header]:-mx-md [&>header]:-mt-md [&>header]:mb-md";

export default async function ReportViewerPage({ params, searchParams }: PageProps<"/reports/[id]">) {
  const { id } = await params;
  const session = await getSession();
  if (!isHrRole(session.user.role)) redirect("/dashboard");
  const { year: y } = await searchParams;
  const year = Number(y) || new Date().getUTCFullYear();
  const yearSwitch = (
    <>
      {[year - 1, year].map((yr) => (
        <Link key={yr} href={`?year=${yr}`} className={`rounded-lg px-md py-2 font-headline text-footnote ${yr === year ? "bg-primary-container text-on-primary-container" : "bg-surface-container-high text-on-surface-variant"}`}>{yr}</Link>
      ))}
    </>
  );
  const back = <Link href="/reports" className="mb-md inline-flex items-center gap-xs font-footnote text-footnote text-on-surface-variant hover:text-primary"><span className="material-symbols-outlined text-[18px]">arrow_back</span>Reports</Link>;

  if (id === "headcount") {
    const raw = await serverApiOr<any>(`api/v1/reports/headcount`, null);
    const total = raw?.total ?? 0;
    const r: Headcount = {
      year,
      total,
      turnoverRate: 0,
      byDepartment: raw?.byDepartment?.map((d: any) => ({ key: d.department, count: d.count })) ?? [],
      byEmploymentType: raw?.byType?.map((t: any) => ({ key: t.type, count: t.count })) ?? [],
      byStatus: raw?.byStatus?.map((s: any) => ({ key: s.status, count: s.count })) ?? [],
      byGender: [],
      monthly: MONTHS.map((_, i) => ({ month: i + 1, headcount: total, hires: 0, exits: 0 })),
    };
    const months = year === new Date().getUTCFullYear() ? r.monthly.slice(0, new Date().getUTCMonth() + 1) : r.monthly;
    return (
      <Page>
        {back}
        <PageHeader title="Headcount & Demographics" subtitle={`${r.total} current employees · turnover ${r.turnoverRate}% in ${year}`} actions={<>{yearSwitch}<DownloadCsv filename={`headcount-${year}.csv`} header={["Month", "Headcount", "Hires", "Exits"]} rows={r.monthly.map((m) => [MONTHS[m.month - 1], m.headcount, m.hires, m.exits])} className={secondaryButton} label="Export" /></>} />
        <Card title="Headcount by month" className={`mb-gutter ${cardCls}`}>
          <TrendChart label="Headcount by month" valueFormat="number" series={[{ name: "Headcount", points: months.map((m) => ({ label: MONTHS[m.month - 1], value: m.headcount })) }]} />
        </Card>
        <div className="mb-gutter grid grid-cols-1 gap-gutter lg:grid-cols-2">
          <Card title="By department" className={cardCls}><BarList label="Employees by department" data={r.byDepartment.map((d) => ({ label: d.key, value: d.count }))} /></Card>
          <Card title="Hires per month" className={cardCls}><ColumnChart label="Hires per month" valueFormat="number" data={r.monthly.map((m) => ({ label: MONTHS[m.month - 1], value: m.hires }))} colorIndex={2} /></Card>
        </div>
        <div className="grid grid-cols-1 gap-gutter md:grid-cols-3">
          {[["Employment type", r.byEmploymentType], ["Status", r.byStatus], ["Gender", r.byGender]].map(([title, data]) => (
            <Card key={title as string} title={title as string} className={cardCls}>
              <StackedBar label={title as string} data={(data as Tally).map((d) => ({ label: titleCase(d.key), value: d.count }))} />
            </Card>
          ))}
        </div>
      </Page>
    );
  }

  if (id === "attendance") {
    const raw = await serverApiOr<any>("api/v1/reports/attendance-summary", null);
    const presenceNum = raw?.presenceRate ? parseFloat(raw.presenceRate) : 95;
    const nowIso = new Date().toISOString();
    const r: Attendance = {
      from: nowIso.slice(0, 7) + "-01",
      to: nowIso.slice(0, 10),
      headcount: raw?.totalRecords ?? 0,
      averageRate: isNaN(presenceNum) ? 95 : presenceNum,
      lateArrivals: raw?.late ?? 0,
      daily: [],
    };
    return (
      <Page>
        {back}
        <PageHeader title="Attendance & Time" subtitle={`${fmtDay(r.from)} – ${fmtDay(r.to)} · ${r.headcount} records`} actions={<DownloadCsv filename="attendance-30d.csv" header={["Date", "Present", "Late", "Rate %"]} rows={r.daily.map((d) => [d.date, d.present, d.late, d.rate])} className={secondaryButton} label="Export" />} />
        <div className="mb-gutter grid grid-cols-2 gap-gutter md:grid-cols-4">
          <div className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow"><p className="font-footnote text-footnote text-on-surface-variant">Average attendance</p><p className="font-title-1 text-title-1 text-on-surface">{r.averageRate}%</p></div>
          <div className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow"><p className="font-footnote text-footnote text-on-surface-variant">Late arrivals</p><p className="font-title-1 text-title-1 text-on-surface">{r.lateArrivals}</p></div>
        </div>
        <Card title="Daily attendance rate" className={cardCls}>
          <TrendChart label="Daily attendance rate" valueFormat="percent" series={[{ name: "Attendance", points: r.daily.map((d) => ({ label: d.date.slice(5), value: d.rate })) }]} />
        </Card>
      </Page>
    );
  }

  if (id === "leave") {
    const raw = await serverApiOr<any>(`api/v1/reports/leave-summary?year=${year}`, null);
    const byType = (raw?.byType ?? []).map((t: any) => ({ key: t.leaveType, days: t.totalDays }));
    const byDepartment = (raw?.byDepartment ?? []).map((d: any) => ({ key: d.department, days: d.totalDays }));
    const totalDays = byType.reduce((sum: number, t: any) => sum + t.days, 0);
    const r: Leave = {
      year,
      totalDays,
      byType,
      byDepartment,
      monthly: MONTHS.map((_, i) => ({ month: i + 1, days: 0 })),
    };
    return (
      <Page>
        {back}
        <PageHeader title="Leave & Absence" subtitle={`${r.totalDays} approved leave days in ${year}`} actions={<>{yearSwitch}<DownloadCsv filename={`leave-${year}.csv`} header={["Leave type", "Days"]} rows={r.byType.map((t) => [t.key, t.days])} className={secondaryButton} label="Export" /></>} />
        <Card title="Days taken by month" className={`mb-gutter ${cardCls}`}>
          <ColumnChart label="Leave days by month" valueFormat="number" data={r.monthly.map((m) => ({ label: MONTHS[m.month - 1], value: m.days }))} />
        </Card>
        <div className="grid grid-cols-1 gap-gutter lg:grid-cols-2">
          <Card title="By leave type" className={cardCls}><BarList label="Days by leave type" data={r.byType.map((t) => ({ label: t.key, value: t.days }))} /></Card>
          <Card title="By department" className={cardCls}><BarList label="Days by department" data={r.byDepartment.map((t) => ({ label: t.key, value: t.days }))} colorIndex={1} /></Card>
        </div>
      </Page>
    );
  }

  notFound();
}
