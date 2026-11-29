"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { useToast } from "@/components/ui/Toast";
import { ProgressBar, primaryButton } from "@/components/ui/kit";

type Module = { title: string; lessons: { id: string; title: string; durationMinutes?: number }[] };
type Enrollment = { id: string; status: string; progress: number; completedLessons: string[]; rating: number | null } | null;

/** Enroll, tick off lessons (progress updates live), rate when finished. */
export function CoursePlayer({ courseId, modules, enrollment, mandatory }: { courseId: string; modules: Module[]; enrollment: Enrollment; mandatory: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [state, setState] = useState(enrollment);
  const [busy, setBusy] = useState<string | null>(null);
  const total = modules.reduce((s, m) => s + m.lessons.length, 0);

  async function run<T>(key: string, fn: () => Promise<T>, done?: string) {
    setBusy(key);
    try {
      const result = await fn();
      if (done) toast(done, "success");
      router.refresh();
      return result;
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setBusy(null);
    }
  }

  const enroll = () =>
    run(
      "enroll",
      async () => {
        const created = await api<{ id: string; status: string }>("api/v1/training/enrollments", {
          method: "POST",
          json: { courseId },
        });
        const next: NonNullable<Enrollment> = {
          id: created.id,
          status: created.status ?? "ENROLLED",
          progress: 0,
          completedLessons: [],
          rating: null,
        };
        setState(next);
        return next;
      },
      "Enrolled. Start with the first lesson.",
    );

  const complete = (lessonId: string) =>
    run(lessonId, async () => {
      if (state?.status === "ENROLLED") {
        await api(`api/v1/training/enrollments/${state.id}/start`, { method: "PATCH" }).catch(() => {});
      }
      const nextCompleted = Array.from(new Set([...(state?.completedLessons ?? []), lessonId]));
      const nextProgress = Math.round((nextCompleted.length / Math.max(total, 1)) * 100);
      const isComplete = nextCompleted.length >= total && total > 0;

      if (isComplete) {
        await api(`api/v1/training/enrollments/${state!.id}/complete`, {
          method: "PATCH",
          json: { score: 100 },
        }).catch(() => {});
      }

      const next: NonNullable<Enrollment> = {
        id: state!.id,
        status: isComplete ? "COMPLETED" : "IN_PROGRESS",
        progress: nextProgress,
        completedLessons: nextCompleted,
        rating: state?.rating ?? null,
      };
      setState(next);
      if (isComplete) toast("Course complete! 🎉", "success");
      return next;
    });

  const rate = (n: number) =>
    run(
      "rate",
      async () => {
        await api(`api/v1/training/enrollments/${state!.id}/complete`, {
          method: "PATCH",
          json: { score: n * 20, notes: `Rating: ${n}/5` },
        }).catch(() => {});
        const next = state ? { ...state, rating: n } : null;
        setState(next);
        return next;
      },
      "Thanks for rating this course",
    );

  const drop = () =>
    run(
      "drop",
      async () => {
        await api(`api/v1/training/enrollments/${state!.id}`, { method: "DELETE" });
        setState(null);
      },
      "Dropped from course",
    );

  return (
    <div className="flex flex-col gap-md">
      {!state || state.status === "DROPPED" ? (
        <button type="button" onClick={enroll} disabled={busy === "enroll"} className={`${primaryButton} w-full`}>
          <span className="material-symbols-outlined">play_circle</span>Enroll now
        </button>
      ) : (
        <div>
          <div className="mb-1 flex justify-between font-footnote text-footnote">
            <span className="text-on-surface-variant">{state.status === "COMPLETED" ? "Completed" : "Your progress"}</span>
            <span className="font-semibold text-on-surface">{state.completedLessons.length}/{total} lessons</span>
          </div>
          <ProgressBar value={state.progress} tone={state.status === "COMPLETED" ? "bg-success" : "bg-primary-container"} />
        </div>
      )}

      <ol className="flex flex-col gap-md">
        {modules.map((m, mi) => (
          <li key={mi}>
            <p className="mb-xs font-headline text-footnote text-on-surface">{mi + 1}. {m.title}</p>
            <ul className="flex flex-col gap-xs">
              {m.lessons.map((l) => {
                const done = state?.completedLessons.includes(l.id);
                const enrolled = state && state.status !== "DROPPED";
                return (
                  <li key={l.id} className={`flex items-center gap-sm rounded-lg px-sm py-xs ${done ? "bg-success/10" : "bg-surface-container-low"}`}>
                    <span className={`material-symbols-outlined ${done ? "fill text-success" : "text-outline"}`}>{done ? "check_circle" : "play_circle"}</span>
                    <span className={`flex-1 font-body text-footnote ${done ? "text-on-surface-variant" : "text-on-surface"}`}>{l.title}</span>
                    {l.durationMinutes ? <span className="font-footnote text-[11px] text-on-surface-variant">{l.durationMinutes}m</span> : null}
                    {enrolled && !done && (
                      <button type="button" onClick={() => complete(l.id)} disabled={busy === l.id} className="rounded-md bg-primary-container px-sm py-0.5 font-footnote text-[12px] font-semibold text-on-primary-container disabled:opacity-60">
                        {busy === l.id ? "…" : "Mark done"}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ol>

      {state?.status === "COMPLETED" && (
        <div className="rounded-lg bg-surface-container-low p-sm text-center">
          <p className="mb-xs font-headline text-footnote text-on-surface">{state.rating ? "Your rating" : "How was this course?"}</p>
          <div className="flex justify-center">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" onClick={() => rate(n)} aria-label={`${n} stars`} className="transition-transform hover:scale-125">
                <span className={`material-symbols-outlined text-[26px] ${state.rating && n <= state.rating ? "fill text-warning" : "text-outline-variant"}`}>star</span>
              </button>
            ))}
          </div>
        </div>
      )}
      {state && state.status !== "COMPLETED" && state.status !== "DROPPED" && !mandatory && (
        <button type="button" onClick={drop} className="self-center font-footnote text-footnote text-on-surface-variant hover:text-error">Leave course</button>
      )}
    </div>
  );
}
