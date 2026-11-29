"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import { useToast } from "@/components/ui/Toast";

const INPUT =
  "w-full rounded-lg border border-outline-variant bg-surface-container-lowest py-sm pl-xl pr-sm font-body text-body text-on-surface transition-colors placeholder:text-outline focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";
const PRIMARY =
  "flex h-[44px] w-full items-center justify-center gap-xs rounded-lg bg-primary font-headline text-headline text-on-primary transition-all hover:bg-primary/90 active:scale-[0.98] disabled:opacity-70";

function Badge({ icon, tone = "bg-surface-container-high" }: { icon: string; tone?: string }) {
  return (
    <div className={`pop-badge mb-lg flex h-24 w-24 items-center justify-center rounded-full border border-outline-variant/30 shadow-sm ${tone}`}>
      <span className="material-symbols-outlined fill text-[48px] text-primary">{icon}</span>
    </div>
  );
}

function ErrorLine({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="flex items-center gap-xs rounded-lg bg-error-container/50 px-sm py-xs text-left font-footnote text-footnote text-on-error-container">
      <span className="material-symbols-outlined text-[18px]">error</span>
      {message}
    </p>
  );
}

/** "Reset your password" → "Check your inbox", as designed in Stitch. */
export function ForgotPasswordCard() {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await api<{ resetToken: string }>("api/v1/auth/password/verify-otp", { method: "POST", json: { email: sentTo, otp: code } });
      setResetToken(res.resetToken);
    } catch (err) {
      setError(err instanceof ApiError && err.status === 429 ? "Too many attempts. Wait a minute and try again." : (err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api("api/v1/auth/password/reset-request", { method: "POST", json: { email } });
      setSentTo(email);
    } catch (err) {
      setError(err instanceof ApiError && err.status === 429 ? "Too many attempts. Wait a minute and try again." : (err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (resetToken) return <ResetPasswordCard token={resetToken} />;

  if (sentTo) {
    return (
      <div className="fade-in flex flex-col items-center text-center">
        <Badge icon="mark_email_read" tone="bg-secondary-fixed/50" />
        <div className="mb-lg w-full space-y-sm">
          <h2 className="font-title-1 text-title-1 text-on-surface">Check your inbox</h2>
          <p className="font-body text-body text-on-surface-variant">
            If an account exists for <span className="font-headline text-on-surface">{sentTo}</span>, we&apos;ve sent a 6-digit code to reset your
            password. It expires in 15 minutes.
          </p>
        </div>
        <form className="w-full space-y-md" onSubmit={verify}>
          <label className="sr-only" htmlFor="otp">6-digit code</label>
          <input id="otp" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required autoComplete="one-time-code" placeholder="000000" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} className={`${INPUT} pl-sm text-center tracking-[0.5em]`} />
          <ErrorLine message={error} />
          <button className={PRIMARY} type="submit" disabled={busy || code.length !== 6}>
            {busy ? "Verifying…" : "Verify code"}
          </button>
          <p className="text-center font-footnote text-footnote text-outline">Didn&apos;t receive the email? Check your spam folder or try again in a few minutes.</p>
          <button
            type="button"
            onClick={() => {
              setSentTo(null);
              setEmail("");
              setCode("");
              setError(null);
            }}
            className="h-[44px] w-full rounded-lg bg-surface-container-high font-headline text-headline text-primary transition-colors hover:bg-surface-container-highest"
          >
            Try another email
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center text-center">
      <Badge icon="lock_reset" />
      <div className="mb-lg w-full space-y-sm">
        <h1 className="font-title-1 text-title-1 text-on-surface">Reset your password</h1>
        <p className="font-body text-body text-on-surface-variant">Enter your work email address and we&apos;ll send you a code to securely reset your password.</p>
      </div>
      <form className="w-full space-y-lg" onSubmit={submit}>
        <div className="space-y-xs text-left">
          <label className="sr-only" htmlFor="email">Work Email</label>
          <div className="relative">
            <span className="material-symbols-outlined pointer-events-none absolute inset-y-0 left-sm flex items-center text-outline">mail</span>
            <input id="email" type="email" required autoComplete="email" placeholder="name@company.com" value={email} onChange={(e) => setEmail(e.target.value)} className={INPUT} />
          </div>
        </div>
        <ErrorLine message={error} />
        <button className={PRIMARY} type="submit" disabled={busy}>
          {busy ? <span className="material-symbols-outlined animate-spin text-[20px]">progress_activity</span> : null}
          <span>{busy ? "Sending…" : "Send Reset Code"}</span>
          {!busy && <span className="material-symbols-outlined text-[20px]">arrow_forward</span>}
        </button>
      </form>
    </div>
  );
}

function extractEmailFromJwt(jwtToken: string): string | null {
  try {
    const parts = jwtToken.split(".");
    if (parts.length < 2) return null;
    const payload = JSON.parse(atob(parts[1]));
    return typeof payload.email === "string" ? payload.email : null;
  } catch {
    return null;
  }
}

/** Choose a new password from the emailed link. */
export function ResetPasswordCard({ token }: { token: string | null }) {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState(() => (token ? extractEmailFromJwt(token) ?? "" : ""));
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const rules = [
    { ok: password.length >= 8, label: "8+ characters" },
    { ok: /[a-z]/.test(password) && /[A-Z]/.test(password), label: "Upper & lower case" },
    { ok: /\d/.test(password), label: "A number" },
    { ok: /[@$!%*?&]/.test(password), label: "A symbol (@$!%*?&)" },
  ];

  if (!token) {
    return (
      <div className="flex flex-col items-center text-center">
        <Badge icon="link_off" tone="bg-error-container/40" />
        <h1 className="mb-sm font-title-1 text-title-1 text-on-surface">Link not valid</h1>
        <p className="mb-lg font-body text-body text-on-surface-variant">This reset link is incomplete. Request a new one.</p>
        <Link href="/forgot-password" className={PRIMARY}>Request a new link</Link>
      </div>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return setError("Email address is required.");
    if (!rules.every((r) => r.ok)) return setError("Choose a password that meets all the requirements.");
    if (password !== confirm) return setError("Passwords don't match.");
    setBusy(true);
    setError(null);
    try {
      await api("api/v1/auth/password/reset", {
        method: "POST",
        json: { email, newPassword: password, resetToken: token },
      });
      toast("Password updated. Sign in with your new password.", "success");
      router.replace("/login");
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-center text-center">
      <Badge icon="password" />
      <div className="mb-lg w-full space-y-sm">
        <h1 className="font-title-1 text-title-1 text-on-surface">Choose a new password</h1>
        <p className="font-body text-body text-on-surface-variant">You&apos;ll be signed out on all devices.</p>
      </div>
      <form className="w-full space-y-md text-left" onSubmit={submit}>
        {!email && (
          <div className="relative">
            <span className="material-symbols-outlined pointer-events-none absolute inset-y-0 left-sm flex items-center text-outline">mail</span>
            <input aria-label="Work Email" type="email" required autoComplete="email" placeholder="name@company.com" value={email} onChange={(e) => setEmail(e.target.value)} className={INPUT} />
          </div>
        )}
        <div className="relative">
          <span className="material-symbols-outlined pointer-events-none absolute inset-y-0 left-sm flex items-center text-outline">lock</span>
          <input aria-label="New password" type={show ? "text" : "password"} required autoComplete="new-password" placeholder="New password" value={password} onChange={(e) => setPassword(e.target.value)} className={INPUT} />
          <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"} className="absolute inset-y-0 right-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-[20px]">{show ? "visibility" : "visibility_off"}</span>
          </button>
        </div>
        <ul className="grid grid-cols-2 gap-xs">
          {rules.map((r) => (
            <li key={r.label} className={`flex items-center gap-xs font-footnote text-footnote transition-colors ${r.ok ? "text-success" : "text-on-surface-variant"}`}>
              <span className="material-symbols-outlined text-[16px]">{r.ok ? "check_circle" : "radio_button_unchecked"}</span>
              {r.label}
            </li>
          ))}
        </ul>
        <div className="relative">
          <span className="material-symbols-outlined pointer-events-none absolute inset-y-0 left-sm flex items-center text-outline">lock</span>
          <input aria-label="Confirm new password" type={show ? "text" : "password"} required autoComplete="new-password" placeholder="Confirm new password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={INPUT} />
        </div>
        <ErrorLine message={error} />
        <button className={PRIMARY} type="submit" disabled={busy}>
          {busy && <span className="material-symbols-outlined animate-spin text-[20px]">progress_activity</span>}
          {busy ? "Saving…" : "Reset password"}
        </button>
      </form>
    </div>
  );
}
