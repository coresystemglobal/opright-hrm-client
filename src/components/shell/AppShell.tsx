"use client";

import { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { Motion } from "../motion/Motion";
import { ProductTour } from "../onboarding/ProductTour";
import { Suspense } from "react";
import { SessionProvider, type ClientSession } from "./SessionContext";

export function AppShell({ session, unread, children }: { session: ClientSession; unread: number; children: React.ReactNode }) {
  const [navOpen, setNavOpen] = useState(false);

  return (
    <SessionProvider session={session}>
    <div className="min-h-screen bg-background">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-md focus:top-md focus:z-[60] focus:rounded-lg focus:bg-primary-container focus:px-md focus:py-sm focus:text-on-primary-container"
      >
        Skip to content
      </a>
      <Sidebar open={navOpen} onNavigate={() => setNavOpen(false)} />
      {navOpen && (
        <div aria-hidden className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm md:hidden" onClick={() => setNavOpen(false)} />
      )}
      <div className="min-h-screen md:ml-[280px]">
        <Topbar onMenu={() => setNavOpen(true)} unread={unread} />
        <main id="content">{children}</main>
        <Motion />
        <Suspense>
          <ProductTour />
        </Suspense>
      </div>
    </div>
    </SessionProvider>
  );
}
