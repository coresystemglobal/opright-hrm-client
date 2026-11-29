import Link from "next/link";

/** Shown for unknown URLs and whenever a screen calls notFound() (e.g. a person who doesn't exist). */
export default function NotFound() {
  return (
    <div role="status" className="page-enter mx-auto flex min-h-[60vh] max-w-[32rem] flex-col items-center justify-center px-md py-2xl text-center">
      <span className="mb-md flex h-16 w-16 items-center justify-center rounded-full bg-surface-container-high text-outline">
        <span className="material-symbols-outlined text-[32px]">search_off</span>
      </span>
      <h1 className="font-title-2 text-title-2 text-on-surface">Page not found</h1>
      <p className="mt-xs font-body text-body text-on-surface-variant">This page doesn&apos;t exist, or you don&apos;t have access to it.</p>
      <Link href="/dashboard" className="mt-lg inline-flex items-center gap-sm rounded-lg bg-primary-container px-md py-2 font-headline text-headline text-on-primary-container hover:opacity-90">
        <span className="material-symbols-outlined text-[20px]">home</span>
        Back to dashboard
      </Link>
    </div>
  );
}
