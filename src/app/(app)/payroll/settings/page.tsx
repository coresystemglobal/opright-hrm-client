// Stitch screen "Payroll Settings", backed by /api/v1/payroll/components and /api/v1/payroll/salary-grades.
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession, isHrRole, serverApiOr } from "@/lib/server/api";
import type { PayComponent, PayrollConfig } from "@/lib/types";
import { Page, PageHeader } from "@/components/ui/kit";
import { PayrollSettingsForm } from "@/components/payroll/PayrollSettingsForm";

type ApiComponent = { id: string; code: string; name: string; type: string; calcMethod: string; value: string | number; isActive?: boolean; isStatutory?: boolean };

export const metadata: Metadata = { title: "Payroll settings" };

export default async function PayrollSettingsPage() {
  const session = await getSession();
  if (!isHrRole(session.user.role)) redirect("/payroll/payslips");
  const componentsRaw = await serverApiOr<ApiComponent[]>("api/v1/payroll/components", []);
  // Only active, non-statutory components are editable here; the engine owns the statutory ones.
  const components: PayComponent[] = (componentsRaw ?? [])
    .filter((c) => c.isActive !== false && !c.isStatutory)
    .map((c) => ({
      id: c.id,
      code: c.code,
      name: c.name,
      type: c.type === "DEDUCTION" ? "DEDUCTION" : "EARNING",
      calc: c.calcMethod === "FIXED" ? "FIXED" : "PERCENT_OF_BASE",
      value: Number(c.value ?? 0),
    }));

  // Payroll runs monthly in NGN; there is nothing else to configure, and no placeholder components are invented.
  const config: PayrollConfig = { currency: "NGN", payFrequency: "MONTHLY", payDay: 28, components, taxBands: [] };

  return (
    <Page>
      <PageHeader title="Payroll Settings" subtitle="Add extra earnings and deductions to every payslip." />
      <div className="max-w-[64rem]">
        <PayrollSettingsForm config={config} />
      </div>
    </Page>
  );
}
