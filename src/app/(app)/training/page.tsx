// Stitch screen "Course Catalog", backed by /api/v1/training.
import type { Metadata } from "next";
import Link from "next/link";
import { serverApiOr } from "@/lib/server/api";
import type { Course, Enrollment } from "@/lib/types";
import { EmptyState, Page, PageHeader, ProgressBar } from "@/components/ui/kit";
import { CourseCard } from "@/components/training/CourseCard";

export const metadata: Metadata = { title: "Course catalog" };

function mapCourse(raw: any): Course {
  return {
    id: raw.id,
    title: raw.name ?? raw.title ?? "Untitled Course",
    description: raw.description ?? "",
    category: raw.type ?? raw.category ?? "General",
    level: raw.level ?? "ALL_LEVELS",
    format: raw.format ?? "ONLINE",
    durationMinutes: raw.duration ?? raw.durationMinutes ?? 30,
    instructor: raw.provider ?? raw.instructor ?? null,
    thumbnailUrl: raw.url ?? raw.thumbnailUrl ?? null,
    isMandatory: Boolean(raw.isMandatory),
    isPublished: raw.isActive ?? raw.isPublished ?? true,
    lessonCount: raw.lessonCount ?? 1,
    enrolledCount: raw.enrollmentCount ?? raw.enrolledCount ?? 0,
    averageRating: raw.averageRating ?? null,
    myEnrollment: raw.myEnrollment ?? null,
  };
}

function mapEnrollment(raw: any): Enrollment {
  return {
    id: raw.id,
    status: raw.status ?? "ENROLLED",
    progress: raw.progress ?? (raw.status === "COMPLETED" ? 100 : raw.status === "IN_PROGRESS" ? 50 : 0),
    completedLessons: raw.completedLessons ?? [],
    dueDate: raw.dueDate ?? null,
    rating: raw.score ? Math.round(raw.score / 20) : (raw.rating ?? null),
    completedAt: raw.completedAt ?? null,
    course: {
      id: raw.course?.id ?? raw.courseId,
      title: raw.course?.name ?? raw.course?.title ?? "Course",
      category: raw.course?.type ?? raw.course?.category ?? "General",
      thumbnailUrl: raw.course?.url ?? raw.course?.thumbnailUrl ?? null,
      durationMinutes: raw.course?.duration ?? raw.course?.durationMinutes ?? 30,
      isMandatory: Boolean(raw.course?.isMandatory),
      format: raw.course?.format ?? "ONLINE",
    },
  };
}

export default async function CourseCatalogPage({ searchParams }: PageProps<"/training">) {
  const sp = await searchParams;
  const category = typeof sp.category === "string" ? sp.category : "";
  const q = typeof sp.q === "string" ? sp.q : "";
  const params = new URLSearchParams({ ...(category && { category }), ...(q && { search: q }) });
  const [rawCourses, rawAllCourses, rawMine] = await Promise.all([
    serverApiOr<any[]>(`api/v1/training/courses?${params}`, []),
    serverApiOr<any[]>("api/v1/training/courses", []),
    serverApiOr<any>("api/v1/training/enrollments/me", []),
  ]);
  const courses = (rawCourses ?? []).map(mapCourse);
  const allCourses = (rawAllCourses ?? []).map(mapCourse);
  const myEnrollmentsList: any[] = Array.isArray(rawMine) ? rawMine : (rawMine?.enrollments ?? []);
  const myEnrollments = myEnrollmentsList.map(mapEnrollment);
  const categories = [...new Set(allCourses.map((c) => c.category))].filter(Boolean).sort();
  const active = myEnrollments.filter((e) => e.status !== "COMPLETED");

  return (
    <Page>
      <PageHeader
        title="Course Catalog"
        subtitle="Discover new skills and advance your career."
        actions={
          <form action="" className="relative">
            {category && <input type="hidden" name="category" value={category} />}
            <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[20px] text-on-surface-variant">search</span>
            <input name="q" defaultValue={q} placeholder="Search by title or keyword…" aria-label="Search courses" className="w-72 rounded-lg border border-outline-variant bg-surface-container-lowest py-2 pl-10 pr-3 font-body text-footnote text-on-surface focus:border-primary focus:ring-2 focus:ring-primary/20" />
          </form>
        }
      />
      <div className="mb-lg flex flex-wrap gap-xs">
        {["", ...categories].map((c) => (
          <Link key={c || "all"} href={c ? `?category=${encodeURIComponent(c)}` : "?"} className={`rounded-full px-md py-1 font-headline text-footnote ${category === c ? "bg-primary-container text-on-primary-container" : "bg-surface-container-high text-on-surface-variant hover:bg-surface-variant"}`}>
            {c || "All"}
          </Link>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-lg lg:grid-cols-[17rem_1fr]">
        <aside className="h-max rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
          <div className="mb-sm flex items-center justify-between">
            <h2 className="flex items-center gap-xs font-headline text-headline text-on-surface"><span className="material-symbols-outlined text-primary">bookmark</span>My Enrollments</h2>
            <Link href="/training/my" className="font-footnote text-footnote text-primary hover:underline">View all</Link>
          </div>
          {active.length ? (
            <ul className="flex flex-col gap-md">
              {active.slice(0, 4).map((e) => (
                <li key={e.id}>
                  <Link href={`/training/courses/${e.course.id}`} className="block">
                    <p className="mb-1 font-headline text-footnote text-on-surface hover:text-primary">{e.course.title}</p>
                    <ProgressBar value={e.progress} />
                    <p className="mt-0.5 font-footnote text-[11px] text-on-surface-variant">{e.progress}% complete</p>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="font-footnote text-footnote text-on-surface-variant">You&apos;re not enrolled in anything yet.</p>
          )}
        </aside>
        {courses.length ? (
          <div className="grid grid-cols-1 gap-gutter sm:grid-cols-2 xl:grid-cols-3">
            {courses.map((c) => <CourseCard key={c.id} course={c} />)}
          </div>
        ) : (
          <EmptyState icon="school" title={q || category ? "No courses match" : "No courses yet"} body={q || category ? "Try another search or category." : "Your organization hasn't published any courses."} />
        )}
      </div>
    </Page>
  );
}
