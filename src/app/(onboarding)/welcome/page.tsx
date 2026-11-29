// Stitch screens "Welcome Tour" / "Interactive Welcome Tour": a welcome splash that launches the live product tour.
import type { Metadata } from "next";
import Link from "next/link";
import { getSession } from "@/lib/server/api";
import "./styles.css";

export const metadata: Metadata = { title: "Welcome" };

export default async function WelcomePage() {
  const { employee } = await getSession();
  const features = [
    ["dashboard", "Dashboard overview"],
    ["group", "Employee management"],
    ["event_available", "Time & leave"],
    ["payments", "Payroll & payslips"],
    ["auto_awesome", "AI assistant"],
  ];
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-primary-container via-primary to-secondary p-md">
      <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
      <div className="absolute -bottom-40 -right-24 h-[28rem] w-[28rem] rounded-full bg-secondary-container/20 blur-3xl" />
      <div className="welcome-card relative w-full max-w-[28rem] rounded-2xl bg-surface-container-lowest p-xl text-center shadow-level-3">
        <span className="welcome-pop mx-auto mb-md flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-container text-on-primary-container shadow-level-2">
          <span className="material-symbols-outlined fill text-[36px]">waving_hand</span>
        </span>
        <h1 className="mb-xs font-title-1 text-title-1 text-on-surface">Welcome to Opright HRM{employee ? `, ${employee.firstName}` : ""}!</h1>
        <p className="mb-lg font-body text-body text-on-surface-variant">Let&apos;s take a quick tour to help you manage people, not paperwork.</p>
        <ol className="mb-xl flex flex-col gap-sm text-left">
          {features.map(([icon, label], i) => (
            <li key={label} className="welcome-item flex items-center gap-md rounded-xl bg-surface-container-low px-md py-sm" style={{ animationDelay: `${300 + i * 90}ms` }}>
              <span className="material-symbols-outlined text-primary">{icon}</span>
              <span className="font-headline text-footnote text-on-surface">{i + 1}. {label}</span>
            </li>
          ))}
        </ol>
        <Link href="/dashboard/employee?tour=1" className="mb-sm flex w-full items-center justify-center gap-sm rounded-lg bg-primary-container py-3 font-headline text-headline text-on-primary-container shadow-sm transition-all hover:opacity-90 active:scale-[0.98]">
          Start Tour <span className="material-symbols-outlined">arrow_forward</span>
        </Link>
        <Link href="/dashboard" className="font-headline text-footnote text-on-surface-variant hover:text-on-surface">Skip for now</Link>
      </div>
    </div>
  );
}
