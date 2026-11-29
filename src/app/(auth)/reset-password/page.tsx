// Same shell as the Stitch "Forgot password" screen, for choosing the new password.
import type { Metadata } from "next";
import Link from "next/link";
import { ResetPasswordCard } from "@/components/auth/PasswordResetCards";
import "../forgot-password/styles.css";

export const metadata: Metadata = { title: "Reset password" };

export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const { token } = await searchParams;
  return (
    <div className="bg-background min-h-screen flex items-center justify-center font-body text-body text-on-surface antialiased overflow-hidden relative selection:bg-primary-container selection:text-on-primary-container">
      {/* Abstract Ambient Background */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-40 mix-blend-multiply overflow-hidden">
        <div className="absolute -top-1/4 -left-1/4 w-3/4 h-3/4 bg-primary-fixed-dim rounded-full blur-[100px] animate-pulse" style={{ animationDuration: "8s" }} />
        <div className="absolute top-1/2 -right-1/4 w-2/3 h-2/3 bg-secondary-fixed-dim rounded-full blur-[120px] animate-pulse" style={{ animationDuration: "12s" }} />
      </div>
      {/* Main Container */}
      <main className="relative z-10 w-full max-w-[440px] px-margin-mobile md:px-0 slide-up">
        {/* Top Nav / Back Button */}
        <nav className="absolute -top-16 left-0 right-0 mb-lg flex items-center">
          <Link href="/login" className="group -ml-sm flex items-center gap-sm rounded-lg p-sm font-body text-body text-on-surface-variant transition-colors hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary">
            <span className="material-symbols-outlined text-[20px] transition-transform group-hover:-translate-x-1">arrow_back</span>
            <span>Back to login</span>
          </Link>
        </nav>
        {/* Glassmorphism Card */}
        <div className="glass-card rounded-xl bg-surface/80 p-xl">
          <ResetPasswordCard token={typeof token === "string" ? token : null} />
        </div>
        {/* Minimal Footer */}
        <div className="mt-lg text-center">
          <p className="font-footnote text-footnote text-outline flex items-center justify-center gap-xs">
            <span>Secure Login</span>
            <span className="material-symbols-outlined text-[14px]">shield</span>
            <span>Opright HRM</span>
          </p>
        </div>
      </main>
    </div>
  );
}
