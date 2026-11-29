// Stitch screen "My Learning", backed by /api/v1/training/enrollments/me.
import type { Metadata } from "next";
import Link from "next/link";
import { serverApiOr } from "@/lib/server/api";
import { fmtDate } from "@/lib/format";
import type { Enrollment } from "@/lib/types";
import { EmptyState, Page, PageHeader, ProgressBar, StatusChip, primaryButton } from "@/components/ui/kit";
import { duration } from "@/components/training/CourseCard";

export const metadata: Metadata = { title: "My learning" };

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

export default async function MyLearningPage() {
  const rawMine = await serverApiOr<any>("api/v1/training/enrollments/me", []);
  if (!rawMine) return <Page><EmptyState icon="badge" title="No employee profile" body="Learning needs an employee record linked to your login." /></Page>;

  const enrollmentsList: any[] = Array.isArray(rawMine) ? rawMine : (rawMine?.enrollments ?? []);
  const enrollments = enrollmentsList.map(mapEnrollment);
  const inProgress = enrollments.filter((e) => e.status === "IN_PROGRESS" || e.status === "ENROLLED").length;
  const completed = enrollments.filter((e) => e.status === "COMPLETED").length;
  const learningMinutes = enrollments.reduce((sum, e) => sum + (e.course.durationMinutes || 0), 0);
  const summary = { inProgress, completed, overdue: 0, learningMinutes };

  const today = new Date().toISOString().slice(0, 10);
  const active = enrollments.filter((e) => e.status !== "COMPLETED");
  const done = enrollments.filter((e) => e.status === "COMPLETED");

  return (
    <Page>
      <PageHeader title="My Learning" subtitle="Continue your professional development journey." actions={<Link href="/training" className={primaryButton}><span className="material-symbols-outlined">explore</span>Browse catalog</Link>} />
      <div className="mb-lg grid grid-cols-2 gap-gutter md:grid-cols-4">
        {[
          ["In progress", summary.inProgress, "play_circle"],
          ["Completed", summary.completed, "task_alt"],
          ["Overdue", summary.overdue, "alarm"],
          ["Learning time", duration(summary.learningMinutes), "schedule"],
        ].map(([l, v, icon]) => (
          <div key={l as string} className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
            <p className="flex items-center gap-xs font-footnote text-footnote text-on-surface-variant"><span className="material-symbols-outlined text-[18px]">{icon}</span>{l}</p>
            <p className={`font-title-1 text-title-1 ${l === "Overdue" && Number(v) > 0 ? "text-error" : "text-on-surface"}`}>{v}</p>
          </div>
        ))}
      </div>

      <h2 className="mb-sm flex items-center gap-xs font-title-3 text-title-3 text-on-surface"><span className="material-symbols-outlined text-primary">pending</span>In Progress</h2>
      {active.length ? (
        <div className="mb-xl grid grid-cols-1 gap-gutter md:grid-cols-2">
          {active.map((e) => {
            const overdue = e.dueDate && e.dueDate.slice(0, 10) < today;
            return (
              <article key={e.id} className="flex gap-md rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
                <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary-fixed to-secondary-fixed">
                  <span className="material-symbols-outlined text-[32px] text-primary">school</span>
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="mb-xs flex items-center gap-xs">
                    <span className="rounded-full bg-secondary-container/30 px-sm font-footnote text-[11px] font-semibold text-on-secondary-container">{e.course.category}</span>
                    {e.course.isMandatory && <StatusChip status="PENDING" label="Mandatory" dot={false} />}
                  </div>
                  <h3 className="font-headline text-headline text-on-surface">{e.course.title}</h3>
                  <p className={`mb-sm font-footnote text-[12px] ${overdue ? "text-error" : "text-on-surface-variant"}`}>{e.dueDate ? `${overdue ? "Overdue since" : "Due"} ${fmtDate(e.dueDate)}` : duration(e.course.durationMinutes)}</p>
                  <div className="mt-auto flex items-center gap-md">
                    <div className="flex-1">
                      <ProgressBar value={e.progress} />
                      <p className="mt-0.5 font-footnote text-[11px] text-on-surface-variant">{e.progress}% completed</p>
                    </div>
                    <Link href={`/training/courses/${e.course.id}`} className="rounded-lg bg-primary-container px-md py-1.5 font-headline text-footnote text-on-primary-container">{e.progress ? "Continue" : "Start"}</Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="mb-xl"><EmptyState icon="menu_book" title="Nothing in progress" body="Enroll in a course from the catalog to get started." action={{ label: "Browse catalog", href: "/training" }} /></div>
      )}

      {done.length > 0 && (
        <>
          <h2 className="mb-sm flex items-center gap-xs font-title-3 text-title-3 text-on-surface"><span className="material-symbols-outlined text-success">workspace_premium</span>Completed</h2>
          <ul className="grid grid-cols-1 gap-sm md:grid-cols-2">
            {done.map((e) => (
              <li key={e.id}>
                <Link href={`/training/courses/${e.course.id}`} className="flex items-center gap-md rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-sm hover:bg-surface-container-low">
                  <span className="material-symbols-outlined fill text-success">verified</span>
                  <span className="flex-1 font-headline text-footnote text-on-surface">{e.course.title}</span>
                  <span className="font-footnote text-[12px] text-on-surface-variant">{fmtDate(e.completedAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </Page>
  );
}
