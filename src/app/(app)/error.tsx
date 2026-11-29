"use client";

import { useEffect } from "react";

/** Shown when a screen's data can't load (API down, permission, unexpected error). */
export default function AppError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const unreachable = /unreachable/i.test(error.message);
  return (
    <div role="alert" className="page-enter mx-auto flex max-w-[32rem] flex-col items-center px-md py-2xl text-center">
      <span className="mb-md flex h-16 w-16 items-center justify-center rounded-full bg-error-container/50 text-error">
        <span className="material-symbols-outlined text-[32px]">{unreachable ? "cloud_off" : "error"}</span>
      </span>
      <h1 className="font-title-2 text-title-2 text-on-surface">{unreachable ? "Can't reach Opright HRM" : "Something went wrong"}</h1>
      <p className="mt-xs font-body text-body text-on-surface-variant">
        {unreachable ? "The server isn't responding. Check your connection and try again." : error.message || "This page couldn't be loaded."}
      </p>
      <button type="button" onClick={() => retry()} className="mt-lg inline-flex items-center gap-sm rounded-lg bg-primary-container px-md py-2 font-headline text-headline text-on-primary-container hover:opacity-90">
        <span className="material-symbols-outlined text-[20px]">refresh</span>
        Try again
      </button>
    </div>
  );
}
