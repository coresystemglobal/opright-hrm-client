/**
 * Adapts API payloads to the shapes the UI models, once, at the fetch boundary:
 *  - timestamps arrive as zone-less UTC strings (`2024-03-01 00:00:00`), which `new Date()` reads as *local* time and
 *    shifts by the browser's offset; they are rewritten to ISO-8601 UTC (`2024-03-01T00:00:00Z`);
 *  - an employee's `jobTitle` arrives as a `{ id, name, code }` relation; the UI reads the title's name;
 *  - an employee's lifecycle state arrives as `employmentStatus`; the UI reads `status`;
 *  - an employee's photo arrives as `profilePhotoUrl`; the UI reads `avatarUrl`;
 *  - a full employee record keeps address, emergency contact and bank details as flat columns; the UI reads them as
 *    structured objects, and reads `skills`, `location` and `workMode` from `customFields` (empty when unset);
 *  - a leave type keeps its entitlement as `daysAllowed` / `carryOverDays`; the UI reads `annualAllowance` /
 *    `carryOverLimit` (and a notice period, consecutive-day cap and colour the API does not store yet);
 *  - a leave balance carries `carried` and no running total; the UI reads `carriedOver` and `available`, and a
 *    leave type with the defaults above;
 *  - a leave request names its decision `rejectionReason` / `approvedAt` / `rejectedAt`; the UI reads `decisionNote` /
 *    `decidedAt`, plus `halfDay` and `approver`;
 *  - a review cycle has no type, due dates or competencies in the API, and calls a finished cycle `CLOSED`; the UI
 *    reads `COMPLETED` plus defaults for the rest; reviews and goals get the empty values the UI expects;
 *  - a payroll run is a month + year with a `PROCESSING` status once calculated; the UI models a period, a pay date,
 *    an employee count and a currency, and treats a calculated-but-unapproved run as `DRAFT`;
 *  - a payslip keeps `earnings` / `deductions` as `{ CODE: amount }` maps and calls its totals `grossSalary` /
 *    `netSalary`; the UI reads line arrays (code, name, amount) and `grossPay` / `netPay`;
 *  - a payee's bank columns are flat; the UI reads `bankDetails`;
 *  - an API key lists `keyPrefix` / `isActive`; the UI reads `prefix`, `scopes` and `revokedAt`;
 *  - org-chart nodes nest their team under `children`; the UI reads `reports`.
 */
/** The API stores no competency list per cycle; every cycle is rated against this set until it does. */
export const DEFAULT_COMPETENCIES = ["Communication", "Teamwork", "Technical skills", "Ownership", "Leadership"];

function adaptCycle(c: Record<string, unknown>) {
  c.type ??= "ANNUAL";
  c.selfReviewDue ??= null;
  c.managerReviewDue ??= null;
  c.competencies ??= DEFAULT_COMPETENCIES;
  c.progress ??= { total: 0, submitted: 0, percent: 0 };
  if (c.status === "CLOSED") c.status = "COMPLETED";
  return c;
}

const PAY_LINE_NAMES: Record<string, string> = {
  BASIC: "Basic salary",
  PAYE: "Income tax (PAYE)",
  PENSION_EE: "Pension (employee)",
  PENSION_ER: "Pension (employer)",
  NHF: "National Housing Fund",
  NSITF: "NSITF",
  NHIS: "Health insurance (NHIS)",
  LIFE_ASSURANCE: "Life assurance",
};

function toPayLines(map: unknown) {
  if (Array.isArray(map) || !map || typeof map !== "object") return map;
  return Object.entries(map as Record<string, number>).map(([code, amount]) => ({
    code,
    name: PAY_LINE_NAMES[code] ?? code.toLowerCase().replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase()),
    amount: Number(amount),
  }));
}

const ZONELESS_UTC = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}(?:\.\d+)?)$/;

export function adaptApiPayload<T>(value: T): T {
  if (typeof value === "string") return value.replace(ZONELESS_UTC, "$1T$2Z") as T;
  if (Array.isArray(value)) return value.map(adaptApiPayload) as T;
  if (value && typeof value === "object") {
    const out = Object.fromEntries(
      Object.entries(value).map(([key, v]) => [
        key,
        key === "jobTitle" && v && typeof v === "object" && "name" in v ? (v as { name: unknown }).name : adaptApiPayload(v),
      ]),
    ) as Record<string, unknown>;
    const title = (value as Record<string, unknown>).jobTitle;
    if (title && typeof title === "object" && "id" in title) out.jobTitleId ??= (title as { id: unknown }).id;
    if (typeof out.employmentStatus === "string" && out.status === undefined) out.status = out.employmentStatus;
    if (out.avatarUrl === undefined && "profilePhotoUrl" in out) out.avatarUrl = out.profilePhotoUrl;
    if (out.reports === undefined && "managerId" in out && Array.isArray(out.children)) out.reports = out.children;
    if (typeof out.daysAllowed === "number" && "carryOverDays" in out) {
      out.annualAllowance = out.daysAllowed;
      out.carryOverLimit = out.carryOverDays;
      out.minNoticeDays ??= 0;
      out.maxConsecutiveDays ??= null;
      out.color ??= null;
    }
    if (typeof out.entitled === "number" && out.leaveType && typeof out.leaveType === "object") {
      const carried = Number(out.carried ?? out.carriedOver ?? 0);
      out.carriedOver ??= carried;
      out.available ??= Math.max(0, out.entitled + carried - Number(out.used ?? 0) - Number(out.pending ?? 0));
      out.leaveType = { minNoticeDays: 0, maxConsecutiveDays: null, color: null, ...out.leaveType };
    }
    if ("leaveTypeId" in out && "startDate" in out && "days" in out) {
      out.halfDay ??= false;
      out.decisionNote ??= out.rejectionReason ?? null;
      out.decidedAt ??= out.approvedAt ?? out.rejectedAt ?? out.cancelledAt ?? null;
      out.approver ??= null;
      if (out.employee && typeof out.employee === "object") out.employee = { department: null, ...out.employee };
    }
    if ("startDate" in out && "endDate" in out && "createdById" in out && "name" in out) adaptCycle(out);
    if ("cycleId" in out && "reviewerId" in out) {
      out.ratings ??= {};
      if (out.cycle && typeof out.cycle === "object") out.cycle = adaptCycle({ ...out.cycle });
    }
    if ("employeeId" in out && "title" in out && "progress" in out && "dueDate" in out) {
      out.category ??= null;
      out.keyResults ??= [];
      out.cycle ??= null;
    }
    if ("grossSalary" in out && "netSalary" in out && "earnings" in out) {
      out.earnings = toPayLines(out.earnings);
      out.deductions = toPayLines(out.deductions);
      out.grossPay ??= out.grossSalary;
      out.netPay ??= out.netSalary;
      out.currency ??= "NGN";
      const payee = out.employee as Record<string, unknown> | null | undefined;
      if (payee && typeof payee.department === "string") out.employee = { ...payee, department: { name: payee.department } };
      // The run has no pay date of its own; a paid payslip's own timestamp is the date it was paid.
      if (out.payrollRun && typeof out.payrollRun === "object") {
        const run = out.payrollRun as Record<string, unknown>;
        out.payrollRun = { ...run, payDate: run.payDate ?? out.paidAt ?? null };
      }
    }
    if ("bankAccountNumber" in out && "employeeNumber" in out && !("emergencyContactName" in out)) {
      out.bankDetails = out.bankName || out.bankAccountNumber ? { bankName: out.bankName, accountName: out.bankAccountName, accountNumber: out.bankAccountNumber } : null;
    }
    if (typeof out.month === "number" && typeof out.year === "number") {
      const year = Number(out.year);
      const month = Number(out.month);
      const mm = String(month).padStart(2, "0");
      const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
      out.periodStart ??= `${year}-${mm}-01T00:00:00Z`;
      out.periodEnd ??= `${year}-${mm}-${String(lastDay).padStart(2, "0")}T00:00:00Z`;
      out.payDate ??= null;
      out.currency ??= "NGN";
      out.notes ??= null;
      if ("totalGross" in out) out.employeeCount ??= out.payslipCount ?? (Array.isArray(out.payslips) ? out.payslips.length : 0);
      if (out.status === "PROCESSING") out.status = "DRAFT";
    }
    if ("keyPrefix" in out && "isActive" in out && "name" in out) {
      out.prefix ??= out.keyPrefix;
      out.scopes ??= ["read"];
      out.revokedAt ??= out.isActive ? null : (out.updatedAt ?? out.createdAt ?? null);
    }
    if ("employeeNumber" in out && "emergencyContactName" in out) {
      const custom = (out.customFields ?? {}) as Record<string, unknown>;
      const dept = out.department as { id?: string } | null | undefined;
      out.address = { line1: out.address, city: out.city, state: out.state, country: out.country, postalCode: out.postalCode };
      out.emergencyContact = out.emergencyContactName
        ? { name: out.emergencyContactName, phone: out.emergencyContactPhone, relationship: out.emergencyContactRelation }
        : null;
      out.bankDetails = out.bankName ? { bankName: out.bankName, accountName: out.bankAccountName, accountNumber: out.bankAccountNumber } : null;
      out.skills = Array.isArray(custom.skills) ? custom.skills : [];
      out.location ??= custom.location ?? null;
      out.workMode ??= custom.workMode ?? null;
      out.salaryCurrency = out.currency;
      out.departmentId = dept?.id ?? null;
    }
    return out as T;
  }
  return value;
}

/** Endpoints that answer with a paginated `{ data, meta }` envelope where the UI reads a plain array. */
const UNWRAPPED_LISTS = [/^api\/v1\/leave\/requests(\/team|\/all)?(\?|$)/, /^api\/v1\/applications(\?|$)/];

/** Adapts a response body for the endpoint it came from: unwraps list envelopes, then fixes field shapes. */
export function adaptApiResponse<T>(path: string, body: T): T {
  const clean = path.replace(/^\//, "");
  const data = (body as { data?: unknown } | null)?.data;
  const unwrapped = UNWRAPPED_LISTS.some((rx) => rx.test(clean)) && Array.isArray(data) ? data : body;
  return adaptApiPayload(unwrapped) as T;
}
