// Ported from Stitch screen "Sign in"
import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import Link from "next/link";
import "./styles.css";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="bg-background font-body text-on-background h-screen w-screen overflow-hidden flex flex-col md:flex-row antialiased">
      {/* Left Side: Hero / Illustration (Hidden on mobile, 60% on desktop) */}
      <div className="hidden md:flex md:w-[60%] bg-gradient-brand relative overflow-hidden items-center justify-center p-xl">
        {/* Abstract geometric pattern placeholder via image */}
        <div className="absolute inset-0 opacity-20" data-alt="A subtle, abstract geometric pattern overlaid on a deep blue background. The pattern features smooth, overlapping translucent shapes and soft gradients, creating a sense of modern digital depth and professional reliability. The lighting is diffused and atmospheric, suitable for a corporate SaaS login screen hero section." style={{ backgroundImage: "url('/images/login-hero.jpg')" }} />
        <div className="relative z-10 text-center text-white max-w-[32rem]">
          <h1 className="font-display text-display mb-md opacity-0 animate-scale-fade-in">Manage people, not paperwork.</h1>
          <p className="font-body text-body text-blue-100 opacity-0 animate-fade-in-up stagger-1">
            Streamline your HR processes with Opright&apos;s intuitive and powerful platform.
          </p>
        </div>
      </div>
      {/* Right Side: Login Form (100% on mobile, 40% on desktop) */}
      <div className="w-full md:w-[40%] h-full bg-surface-container-lowest flex flex-col justify-center items-center p-margin-mobile md:p-margin-desktop overflow-y-auto">
        <div className="w-full max-w-[24rem]">
          {/* Logo */}
          <div className="mb-xl flex justify-center opacity-0 animate-scale-fade-in">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center text-white shadow-sm">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>groups</span>
              </div>
              <span className="font-title-1 text-title-1 text-primary">Opright HRM</span>
            </div>
          </div>
          <div className="text-center mb-lg opacity-0 animate-fade-in-up stagger-1">
            <h2 className="font-title-3 text-title-3 text-on-surface mb-xs">Welcome back</h2>
            <p className="font-body text-body text-on-surface-variant">Please enter your details to sign in.</p>
          </div>
          <Suspense>
            <LoginForm />
          </Suspense>
          {/* Footer */}
          <p className="mt-xl text-center font-footnote text-footnote text-on-surface-variant opacity-0 animate-fade-in-up stagger-5">
            Don&apos;t have an account?{' '}
            <Link className="text-primary hover:text-primary-container font-medium transition-colors" href="/register">Create account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
