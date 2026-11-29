"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { SocialButtons } from "./SocialButtons";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  // Errors handed back by the social sign-in redirect arrive as ?error=…
  const [error, setError] = useState<string | null>(params.get("error"));
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
    }).catch(() => null);
    const body = await res?.json().catch(() => null);
    if (!res?.ok) {
      setBusy(false);
      setError(body?.message ?? "Could not sign in. Try again.");
      return;
    }
    const next = params.get("next");
    router.replace(next?.startsWith("/") ? next : "/dashboard");
    router.refresh();
  }

  return (
    <>
      <form className="w-full space-y-md" onSubmit={onSubmit} noValidate={false}>
        <div className="floating-input relative opacity-0 animate-fade-in-up stagger-2">
          <input
            className="peer h-12 w-full rounded-lg border border-outline-variant bg-transparent px-3 pb-1 pt-3 font-body text-body text-on-surface placeholder-transparent transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            id="email"
            name="email"
            autoComplete="email"
            placeholder="name@company.com"
            required
            type="email"
            aria-invalid={Boolean(error)}
          />
          <label className="pointer-events-none absolute left-3 top-3 origin-left font-body text-body text-on-surface-variant transition-all" htmlFor="email">
            Email address
          </label>
        </div>
        <div className="floating-input relative opacity-0 animate-fade-in-up stagger-3">
          <input
            className="peer h-12 w-full rounded-lg border border-outline-variant bg-transparent px-3 pb-1 pr-10 pt-3 font-body text-body text-on-surface placeholder-transparent transition-colors focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            id="password"
            name="password"
            autoComplete="current-password"
            placeholder="••••••••"
            required
            type={showPassword ? "text" : "password"}
            aria-invalid={Boolean(error)}
          />
          <label className="pointer-events-none absolute left-3 top-3 origin-left font-body text-body text-on-surface-variant transition-all" htmlFor="password">
            Password
          </label>
          <button
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-on-surface-variant transition-colors hover:bg-surface-variant hover:text-on-surface focus:outline-none"
            type="button"
            onClick={() => setShowPassword((v) => !v)}
          >
            <span className="material-symbols-outlined text-[20px]">{showPassword ? "visibility" : "visibility_off"}</span>
          </button>
        </div>

        {error && (
          <p role="alert" className="shake flex items-center gap-xs rounded-lg bg-error-container/50 px-sm py-xs font-footnote text-footnote text-on-error-container">
            <span className="material-symbols-outlined text-[18px]">error</span>
            {error}
          </p>
        )}

        <div className="flex items-center justify-between opacity-0 animate-fade-in-up stagger-4">
          <label className="group flex cursor-pointer items-center gap-2">
            <input
              name="remember"
              className="h-4 w-4 cursor-pointer rounded border-outline-variant bg-transparent text-primary transition-colors focus:ring-primary focus:ring-offset-0"
              type="checkbox"
            />
            <span className="font-footnote text-footnote text-on-surface-variant transition-colors group-hover:text-on-surface">Remember me</span>
          </label>
          <Link className="font-footnote text-footnote font-medium text-primary transition-colors hover:text-primary-container" href="/forgot-password">
            Forgot password?
          </Link>
        </div>

        <button
          className="flex h-12 w-full items-center justify-center gap-sm rounded-lg bg-primary-container font-headline text-headline text-white shadow-sm transition-all duration-200 hover:bg-primary hover:shadow-md active:scale-[0.98] disabled:opacity-70 opacity-0 animate-fade-in-up stagger-5"
          type="submit"
          disabled={busy}
        >
          {busy && <span className="material-symbols-outlined animate-spin text-[20px]">progress_activity</span>}
          {busy ? "Signing in…" : "Sign In"}
        </button>
      </form>

      <div className="relative my-lg opacity-0 animate-fade-in-up stagger-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-outline-variant/50" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-surface-container-lowest px-2 font-footnote text-footnote text-on-surface-variant">or continue with</span>
        </div>
      </div>
      <SocialButtons />
    </>
  );
}
