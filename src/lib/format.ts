/** Display formatting shared by every screen. Dates from the API are ISO strings (date-only fields at UTC midnight). */

const utc = { timeZone: "UTC" } as const;

export function fmtDate(value: string | Date | null | undefined, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-GB", { ...utc, ...opts });
}

export const fmtDay = (value: string | Date | null | undefined) => fmtDate(value, { weekday: "short", day: "numeric", month: "short" });
export const fmtMonth = (value: string | Date | null | undefined) => fmtDate(value, { month: "long", year: "numeric" });

export function fmtRange(start: string, end: string) {
  if (start.slice(0, 10) === end.slice(0, 10)) return fmtDate(start, { day: "numeric", month: "short" });
  return `${fmtDate(start, { day: "numeric", month: "short" })} – ${fmtDate(end, { day: "numeric", month: "short", year: "numeric" })}`;
}

export function fmtTime(value: string | Date | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function fmtMoney(amount: number | string | null | undefined, currency = "NGN", compact = false) {
  const n = Number(amount ?? 0);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: compact ? 1 : 2,
    minimumFractionDigits: compact ? 0 : 2,
    ...(compact && { notation: "compact" }),
  }).format(n);
}

export function fmtNumber(n: number | null | undefined, digits = 0) {
  return (n ?? 0).toLocaleString("en-US", { maximumFractionDigits: digits });
}

export function timeAgo(value: string | Date) {
  const seconds = Math.round((Date.now() - new Date(value).getTime()) / 1000);
  const units: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, "second"],
    [60, "minute"],
    [24, "hour"],
    [7, "day"],
    [4.35, "week"],
    [12, "month"],
    [Infinity, "year"],
  ];
  let v = seconds;
  for (const [step, unit] of units) {
    if (Math.abs(v) < step) return new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(-Math.round(v), unit);
    v /= step;
  }
  return "";
}

export const fullName = (p?: { firstName?: string | null; lastName?: string | null } | null) => (p ? `${p.firstName ?? ""} ${p.lastName ?? ""}`.trim() : "");

export const titleCase = (s: string | null | undefined) =>
  (s ?? "").toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export function greeting(date = new Date()) {
  const h = date.getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}
