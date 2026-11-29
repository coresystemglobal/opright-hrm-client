import Link from "next/link";
import type { Course } from "@/lib/types";
import { titleCase } from "@/lib/format";
import { ProgressBar } from "@/components/ui/kit";

const CATEGORY_ICON: Record<string, string> = { Compliance: "verified_user", Leadership: "emoji_events", Technical: "code", "Soft Skills": "forum" };
const CATEGORY_BG: Record<string, string> = {
  Compliance: "from-error-container to-tertiary-fixed",
  Leadership: "from-tertiary-fixed to-primary-fixed",
  Technical: "from-primary-fixed to-secondary-fixed",
  "Soft Skills": "from-secondary-fixed to-primary-fixed",
};

export function duration(min: number) {
  return min >= 60 ? `${Math.floor(min / 60)}h${min % 60 ? ` ${min % 60}m` : ""}` : `${min} min`;
}

/** Course tile: generated cover (or the course thumbnail), rating, length and your progress. */
export function CourseCard({ course }: { course: Course }) {
  const mine = course.myEnrollment;
  return (
    <Link href={`/training/courses/${course.id}`} className="group flex flex-col overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow">
      <div className={`relative flex h-32 items-center justify-center bg-gradient-to-br ${CATEGORY_BG[course.category] ?? "from-surface-container-high to-primary-fixed"}`}>
        {course.thumbnailUrl ? (
           
          <img src={course.thumbnailUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <span className="material-symbols-outlined text-[48px] text-on-surface/40 transition-transform duration-300 group-hover:scale-110">{CATEGORY_ICON[course.category] ?? "school"}</span>
        )}
        {course.isMandatory && <span className="absolute left-sm top-sm rounded-full bg-error px-sm py-[2px] font-footnote text-[11px] font-semibold text-on-error">Mandatory</span>}
      </div>
      <div className="flex flex-1 flex-col p-md">
        <div className="mb-xs flex items-center justify-between">
          <span className="rounded-full bg-secondary-container/30 px-sm font-footnote text-[11px] font-semibold text-on-secondary-container">{course.category}</span>
          {course.averageRating !== null && (
            <span className="flex items-center gap-0.5 font-footnote text-footnote text-on-surface">
              <span className="material-symbols-outlined fill text-[16px] text-warning">star</span>
              {course.averageRating.toFixed(1)}
            </span>
          )}
        </div>
        <h3 className="mb-xs font-headline text-headline text-on-surface group-hover:text-primary">{course.title}</h3>
        <p className="mb-md font-footnote text-footnote text-on-surface-variant">
          {duration(course.durationMinutes)} · {titleCase(course.level)} · {course.lessonCount} {course.lessonCount === 1 ? "lesson" : "lessons"}
        </p>
        <div className="mt-auto">
          {mine ? (
            <>
              <div className="mb-1 flex justify-between font-footnote text-[12px] text-on-surface-variant">
                <span>{mine.status === "COMPLETED" ? "Completed" : "In progress"}</span>
                <span>{mine.progress}%</span>
              </div>
              <ProgressBar value={mine.progress} tone={mine.status === "COMPLETED" ? "bg-success" : "bg-primary-container"} />
            </>
          ) : (
            <span className="block rounded-lg bg-surface-container-high py-1.5 text-center font-headline text-footnote text-primary transition-colors group-hover:bg-primary-container group-hover:text-on-primary-container">View course</span>
          )}
        </div>
      </div>
    </Link>
  );
}
