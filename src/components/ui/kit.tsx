import Link from "next/link";
import { titleCase } from "@/lib/format";
import { CountUp } from "@/components/motion/CountUp";

type Tone = "success" | "warning" | "error" | "info" | "neutral" | "primary";

const TONES: Record<Tone, string> = {
  success: "bg-success/15 text-[color-mix(in_srgb,var(--color-success)_80%,black)] dark:text-success",
  warning: "bg-warning/15 text-[color-mix(in_srgb,var(--color-warning)_75%,black)] dark:text-warning",
  error: "bg-error/10 text-error",
  info: "bg-secondary-container/30 text-on-secondary-container",
  neutral: "bg-surface-container-high text-on-surface-variant",
  primary: "bg-primary-fixed text-on-primary-fixed-variant",
};

/** Status → tone for every enum the API returns. */
const STATUS_TONE: Record<string, Tone> = {
  ACTIVE: "success", APPROVED: "success", PAID: "success", COMPLETED: "success", PRESENT: "success", SUBMITTED: "success", ACKNOWLEDGED: "success", HIRED: "success", CONNECTED: "success", PUBLISHED: "success", ON_TRACK: "success", CLOCKED_IN: "success",
  PENDING: "warning", DRAFT: "neutral", IN_PROGRESS: "info", ENROLLED: "info", ONBOARDING: "info", LATE: "warning", HALF_DAY: "warning", AT_RISK: "warning", CALIBRATION: "warning", NOT_STARTED: "neutral", INTERVIEW: "info", OFFER: "primary",
  ON_LEAVE: "primary", REMOTE: "info", WAIVED: "neutral", CLOSED: "neutral", CANCELLED: "neutral", CLOCKED_OUT: "neutral", NOT_CLOCKED_IN: "neutral", DISCONNECTED: "neutral",
  REJECTED: "error", TERMINATED: "error", BEHIND: "error", ABSENT: "error", ERROR: "error", DROPPED: "neutral",
};

export function StatusChip({ status, label, tone, dot = true }: { status?: string | null; label?: string; tone?: Tone; dot?: boolean }) {
  const t = tone ?? STATUS_TONE[status ?? ""] ?? "neutral";
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-sm py-[2px] font-footnote text-[12px] font-semibold ${TONES[t]}`}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />}
      {label ?? titleCase(status)}
    </span>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="mb-lg flex flex-col justify-between gap-md md:flex-row md:items-end">
      <div>
        <h1 className="font-display-mobile text-display-mobile text-on-surface md:font-display md:text-display">{title}</h1>
        {subtitle && <p className="mt-xs font-body text-body text-on-surface-variant">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-sm">{actions}</div>}
    </div>
  );
}

export function Page({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return <div className={`mx-auto w-full px-margin-mobile py-lg md:px-margin-desktop ${wide ? "max-w-[1600px]" : "max-w-7xl"}`}>{children}</div>;
}

export function Card({ children, className = "", title, action }: { children: React.ReactNode; className?: string; title?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <section className={`rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow ${className}`}>
      {title && (
        <header className="flex items-center justify-between gap-sm border-b border-outline-variant/40 px-md py-sm">
          <h2 className="font-title-3 text-title-3 text-on-surface">{title}</h2>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, icon, hint, tone = "primary" }: { label: string; value: React.ReactNode; icon: string; hint?: React.ReactNode; tone?: "primary" | "secondary" | "tertiary" | "error" }) {
  const tones = {
    primary: "bg-primary-fixed text-primary",
    secondary: "bg-secondary-container/25 text-secondary",
    tertiary: "bg-tertiary-fixed/60 text-tertiary",
    error: "bg-error-container/50 text-error",
  };
  return (
    <div className="flex flex-col justify-between rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
      <div className="mb-sm flex items-center justify-between gap-sm">
        <span className="font-footnote text-footnote font-semibold uppercase tracking-wide text-on-surface-variant">{label}</span>
        <span className={`flex h-8 w-8 items-center justify-center rounded-full ${tones[tone]}`}>
          <span className="material-symbols-outlined text-[18px]">{icon}</span>
        </span>
      </div>
      <div className="flex items-baseline gap-sm">
        <span className="font-display text-display text-on-surface">{typeof value === "string" || typeof value === "number" ? <CountUp value={value} /> : value}</span>
        {hint && <span className="font-footnote text-footnote text-on-surface-variant">{hint}</span>}
      </div>
    </div>
  );
}

/** Empty state per the design system: icon, Title-3 heading, body, and a primary call to action. */
export function EmptyState({ icon, title, body, action }: { icon: string; title: string; body?: string; action?: { label: string; href: string } }) {
  return (
    <div role="status" aria-label={title} className="flex flex-col items-center justify-center px-md py-2xl text-center">
      <span className="mb-md flex h-16 w-16 items-center justify-center rounded-full bg-surface-container-high text-outline">
        <span className="material-symbols-outlined text-[32px]">{icon}</span>
      </span>
      <h3 className="font-title-3 text-title-3 text-on-surface">{title}</h3>
      {body && <p className="mt-xs max-w-[28rem] font-body text-body text-on-surface-variant">{body}</p>}
      {action && (
        <Link href={action.href} className="mt-lg inline-flex items-center gap-xs rounded-lg bg-primary-container px-md py-sm font-headline text-headline text-on-primary-container transition-opacity hover:opacity-90">
          <span className="material-symbols-outlined text-[20px]">add</span>
          {action.label}
        </Link>
      )}
    </div>
  );
}

export function ProgressBar({ value, tone = "bg-primary-container", className = "" }: { value: number; tone?: string; className?: string }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-surface-container-high ${className}`} role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div className={`h-full rounded-full ${tone}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

/** Circular progress (the design system's "Progress Ring"). */
export function ProgressRing({ value, size = 96, stroke = 8, color = "var(--color-primary-container)", children }: { value: number; size?: number; stroke?: number; color?: string; children?: React.ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" style={{ stroke: "var(--color-surface-container-high)" }} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" style={{ stroke: color }} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}

export const primaryButton =
  "inline-flex items-center justify-center gap-sm rounded-lg bg-primary-container px-md py-2 font-headline text-headline text-on-primary-container transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-60";
export const secondaryButton =
  "inline-flex items-center justify-center gap-sm rounded-lg border border-outline-variant/50 bg-surface-container-high px-md py-2 font-headline text-headline text-primary transition-colors hover:bg-surface-variant disabled:opacity-60";
export const ghostButton =
  "inline-flex items-center justify-center gap-xs rounded-lg px-sm py-1.5 font-headline text-footnote text-primary transition-colors hover:bg-surface-container-high disabled:opacity-60";
export const inputClass =
  "w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-sm py-2 font-body text-body text-on-surface transition-colors placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 user-invalid:border-error user-invalid:ring-error/20";
