// Stitch screen "Course Detail", backed by /api/v1/training/courses/:id.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { serverApiOr } from "@/lib/server/api";
import { fmtDate, titleCase } from "@/lib/format";
import { Page } from "@/components/ui/kit";
import { CoursePlayer } from "@/components/training/CoursePlayer";
import { duration } from "@/components/training/CourseCard";

export const metadata: Metadata = { title: "Course" };

type Detail = {
  id: string; title: string; description: string; category: string; level: string; format: string; durationMinutes: number; instructor: string | null; isMandatory: boolean; updatedAt: string;
  modules: { title: string; lessons: { id: string; title: string; durationMinutes?: number }[] }[];
  myEnrollment: { id: string; status: string; progress: number; completedLessons: string[]; rating: number | null } | null;
  stats: Record<string, number>;
};

export default async function CourseDetailPage({ params }: PageProps<"/training/courses/[id]">) {
  const { id } = await params;
  const [raw, rawMine] = await Promise.all([
    serverApiOr<any>(`api/v1/training/courses/${id}`, null),
    serverApiOr<any>("api/v1/training/enrollments/me", []),
  ]);
  if (!raw) return notFound();

  const myEnrollmentRaw = Array.isArray(rawMine) ? rawMine.find((e: any) => e.courseId === id || e.course?.id === id) : null;
  const myEnrollment = myEnrollmentRaw
    ? {
        id: myEnrollmentRaw.id,
        status: myEnrollmentRaw.status,
        progress: myEnrollmentRaw.progress ?? (myEnrollmentRaw.status === "COMPLETED" ? 100 : 50),
        completedLessons: myEnrollmentRaw.completedLessons ?? [],
        rating: myEnrollmentRaw.score ? Math.round(myEnrollmentRaw.score / 20) : null,
      }
    : null;

  const c: Detail = {
    id: raw.id,
    title: raw.name ?? raw.title ?? "Course",
    description: raw.description ?? "",
    category: raw.type ?? raw.category ?? "General",
    level: raw.level ?? "ALL_LEVELS",
    format: raw.format ?? "ONLINE",
    durationMinutes: raw.duration ?? raw.durationMinutes ?? 30,
    instructor: raw.provider ?? raw.instructor ?? null,
    isMandatory: Boolean(raw.isMandatory),
    updatedAt: raw.updatedAt ?? new Date().toISOString(),
    modules: raw.modules ?? [{ title: "Overview", lessons: [{ id: "1", title: "Introduction", durationMinutes: raw.duration ?? 30 }] }],
    myEnrollment,
    stats: raw.stats ?? { enrolled: raw.enrollmentCount ?? 0 },
  };

  const learners = Object.values(c.stats).reduce((s, n) => s + n, 0);

  return (
    <Page>
      <nav className="mb-md flex items-center gap-xs font-footnote text-footnote text-on-surface-variant">
        <Link href="/training" className="hover:text-primary">Catalog</Link>
        <span className="material-symbols-outlined text-[16px]">chevron_right</span>
        <Link href={`/training?category=${encodeURIComponent(c.category)}`} className="hover:text-primary">{c.category}</Link>
      </nav>
      <div className="grid grid-cols-1 gap-lg lg:grid-cols-[1fr_22rem]">
        <div className="flex flex-col gap-lg">
          <div className="relative flex aspect-[16/7] items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-primary-container via-primary to-secondary text-on-primary shadow-level-2">
            <span className="material-symbols-outlined text-[96px] opacity-30">school</span>
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/50 to-transparent p-lg">
              <div className="mb-xs flex gap-xs">
                <span className="rounded-full bg-white/20 px-sm font-footnote text-[12px] font-semibold backdrop-blur">{c.category}</span>
                <span className="rounded-full bg-white/20 px-sm font-footnote text-[12px] font-semibold backdrop-blur">{titleCase(c.level)}</span>
                {c.isMandatory && <span className="rounded-full bg-error px-sm font-footnote text-[12px] font-semibold">Mandatory</span>}
              </div>
              <h1 className="font-title-1 text-title-1 text-white">{c.title}</h1>
            </div>
          </div>
          <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg card-shadow">
            <h2 className="mb-sm font-title-3 text-title-3 text-on-surface">About this course</h2>
            <p className="whitespace-pre-line font-body text-body text-on-surface">{c.description}</p>
            <dl className="mt-lg grid grid-cols-2 gap-md sm:grid-cols-4">
              {[
                ["schedule", "Duration", duration(c.durationMinutes)],
                ["smart_display", "Format", titleCase(c.format)],
                ["group", "Learners", String(learners)],
                ["update", "Updated", fmtDate(c.updatedAt, { month: "short", year: "numeric" })],
              ].map(([icon, k, v]) => (
                <div key={k}>
                  <dt className="flex items-center gap-1 font-footnote text-footnote text-on-surface-variant"><span className="material-symbols-outlined text-[16px]">{icon}</span>{k}</dt>
                  <dd className="font-headline text-footnote text-on-surface">{v}</dd>
                </div>
              ))}
            </dl>
          </section>
          {c.instructor && (
            <section className="flex items-center gap-md rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-fixed text-primary"><span className="material-symbols-outlined">person</span></span>
              <div>
                <p className="font-footnote text-footnote text-on-surface-variant">Instructor</p>
                <p className="font-headline text-headline text-on-surface">{c.instructor}</p>
              </div>
            </section>
          )}
        </div>
        <aside className="h-max rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow lg:sticky lg:top-20">
          <h2 className="mb-md font-title-3 text-title-3 text-on-surface">Course content</h2>
          <CoursePlayer courseId={c.id} modules={c.modules} enrollment={c.myEnrollment} mandatory={c.isMandatory} />
        </aside>
      </div>
    </Page>
  );
}
