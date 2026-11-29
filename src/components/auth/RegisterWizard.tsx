"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

const STEPS = ["Account", "Organization", "Done"];

/** Mirrors the API's password rule (RegisterDto): 8+ chars with upper, lower, digit and one of @$!%*?&. */
function strength(password: string) {
  const checks = [
    { ok: password.length >= 8, need: "8+ characters" },
    { ok: /[a-z]/.test(password) && /[A-Z]/.test(password), need: "upper & lower case" },
    { ok: /\d/.test(password), need: "a number" },
    { ok: /[@$!%*?&]/.test(password), need: "a symbol (@$!%*?&)" },
  ];
  const score = checks.filter((c) => c.ok).length;
  const missing = checks.filter((c) => !c.ok).map((c) => c.need);
  const levels = [
    { label: "Use 8+ characters with upper & lower case, a number and a symbol (@$!%*?&).", color: "var(--color-on-surface-variant)" },
    { label: "Weak", color: "var(--color-error)" },
    { label: "Fair", color: "var(--color-tertiary-container)" },
    { label: "Good", color: "var(--color-secondary)" },
    { label: "Strong", color: "var(--color-success)" },
  ];
  const level = levels[password ? Math.max(1, score) : 0];
  // Naming what is missing matters most near the end: a password lacking only an accepted symbol (say, `#`) would
  // otherwise read "Good" and then be refused.
  const label = password && missing.length ? `${level.label} — still needed: ${missing.join(", ")}` : level.label;
  return { score, valid: score === 4, ...level, label };
}

export function RegisterWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "", confirmPassword: "", companyName: "" });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const pw = strength(form.password);
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [key]: e.target.value }));

  function nextFromAccount(e: React.FormEvent) {
    e.preventDefault();
    if (!pw.valid) return setError("Choose a stronger password.");
    if (form.password !== form.confirmPassword) return setError("Passwords don't match.");
    setError(null);
    setStep(1);
  }

  async function createAccount(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { confirmPassword, ...payload } = form;
    void confirmPassword;
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, companyName: payload.companyName || undefined }),
    }).catch(() => null);
    const body = await res?.json().catch(() => null);
    setBusy(false);
    if (!res?.ok) {
      setError(body?.message ?? "Could not create your account.");
      // Account problems (e.g. email taken) are fixed on step 1.
      if (res?.status === 409 || res?.status === 400) setStep(0);
      return;
    }
    setStep(2);
    if (!body?.signedIn) setTimeout(() => router.push("/login"), 1800);
  }

  return (
    <div className="wizard-card bg-surface-container-lowest">
      <div className="mb-8 text-center">
        <h1 className="mb-2 font-title-1 text-title-1 text-on-surface">Create Account</h1>
        <p className="font-body text-body text-on-surface-variant">Join Opright HRM to manage your team.</p>
      </div>

      <div className="progress-bar-container" aria-label={`Step ${step + 1} of ${STEPS.length}`}>
        <div className="progress-fill" style={{ width: `${(step / (STEPS.length - 1)) * 100}%` }} />
        {STEPS.map((label, i) => (
          <div key={label} className={`progress-step ${i < step ? "completed" : i === step ? "active" : ""}`} title={label}>
            {i < step ? <span className="material-symbols-outlined text-[16px]">check</span> : i + 1}
          </div>
        ))}
      </div>

      {error && (
        <p role="alert" className="shake mb-md flex items-center gap-xs rounded-lg bg-error-container/50 px-sm py-xs font-footnote text-footnote text-on-error-container">
          <span className="material-symbols-outlined text-[18px]">error</span>
          {error}
        </p>
      )}

      <div className="overflow-hidden">
        <div className="step-container" style={{ transform: `translateX(-${step * 33.333}%)` }}>
          {/* Step 1: Account */}
          <div className="step" aria-hidden={step !== 0} inert={step !== 0}>
            <form onSubmit={nextFromAccount}>
              <div className="grid grid-cols-2 gap-4">
                <div className="input-group">
                  <label className="font-footnote text-footnote" htmlFor="firstName">First Name</label>
                  <input className="font-body text-body" id="firstName" autoComplete="given-name" placeholder="John" required minLength={2} value={form.firstName} onChange={set("firstName")} />
                </div>
                <div className="input-group">
                  <label className="font-footnote text-footnote" htmlFor="lastName">Last Name</label>
                  <input className="font-body text-body" id="lastName" autoComplete="family-name" placeholder="Doe" required minLength={2} value={form.lastName} onChange={set("lastName")} />
                </div>
              </div>
              <div className="input-group">
                <label className="font-footnote text-footnote" htmlFor="email">Work Email</label>
                <input className="font-body text-body" id="email" type="email" autoComplete="email" placeholder="john.doe@company.com" required value={form.email} onChange={set("email")} />
              </div>
              <div className="input-group">
                <label className="font-footnote text-footnote" htmlFor="password">Password</label>
                <input className="font-body text-body" id="password" type="password" autoComplete="new-password" placeholder="••••••••" required value={form.password} onChange={set("password")} />
                <div className="password-strength-bar">
                  <div className="password-strength-fill" style={{ width: `${form.password ? Math.max(1, pw.score) * 25 : 0}%`, backgroundColor: pw.color }} />
                </div>
                <p className="mt-1 font-footnote text-[11px] transition-colors" style={{ color: pw.color }} aria-live="polite">
                  {pw.label}
                </p>
              </div>
              <div className="input-group">
                <label className="font-footnote text-footnote" htmlFor="confirmPassword">Confirm Password</label>
                <input className="font-body text-body" id="confirmPassword" type="password" autoComplete="new-password" placeholder="••••••••" required value={form.confirmPassword} onChange={set("confirmPassword")} />
              </div>
              <button className="btn-primary font-headline text-headline" type="submit">Next Step</button>
              <p className="mt-md text-center font-footnote text-footnote text-on-surface-variant">
                Already have an account?{" "}
                <Link href="/login" className="font-medium text-primary hover:text-primary-container">Sign in</Link>
              </p>
            </form>
          </div>

          {/* Step 2: Organization */}
          <div className="step" aria-hidden={step !== 1} inert={step !== 1}>
            <form onSubmit={createAccount}>
              <h2 className="mb-4 font-title-3 text-title-3 text-on-surface">Organization Details</h2>
              <p className="mb-6 font-body text-body text-on-surface-variant">Tell us about your company. You&apos;ll be its first admin.</p>
              <div className="input-group">
                <label className="font-footnote text-footnote" htmlFor="companyName">Company Name</label>
                <input className="font-body text-body" id="companyName" autoComplete="organization" placeholder="Acme Corp" value={form.companyName} onChange={set("companyName")} />
              </div>
              <div className="flex gap-4">
                <button className="btn-primary btn-secondary font-headline text-headline" type="button" onClick={() => setStep(0)}>Back</button>
                <button className="btn-primary flex items-center justify-center gap-sm font-headline text-headline" type="submit" disabled={busy}>
                  {busy && <span className="material-symbols-outlined animate-spin text-[20px]">progress_activity</span>}
                  {busy ? "Creating…" : "Create Account"}
                </button>
              </div>
            </form>
          </div>

          {/* Step 3: Confirmation */}
          <div className="step py-8 text-center" aria-hidden={step !== 2} inert={step !== 2}>
            <span className={`material-symbols-outlined fill mb-4 text-6xl text-primary-container ${step === 2 ? "pop-in" : ""}`}>check_circle</span>
            <h2 className="mb-4 font-title-3 text-title-3 text-on-surface">You&apos;re All Set!</h2>
            <p className="mb-6 font-body text-body text-on-surface-variant">
              {form.companyName || "Your organization"} is ready on Opright HRM.
            </p>
            <button className="btn-primary font-headline text-headline" type="button" onClick={() => router.replace("/welcome")}>
              Take the tour
            </button>
            <Link href="/dashboard" className="mt-md inline-block font-footnote text-footnote text-primary hover:text-primary-container">
              Skip to dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
