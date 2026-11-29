// Stitch screen "My Goals", backed by /api/v1/performance/goals.
import type { Metadata } from "next";
import Link from "next/link";
import { serverApiOr } from "@/lib/server/api";
import { fmtDate, titleCase } from "@/lib/format";
import type { Goal } from "@/lib/types";
import { EmptyState, Page, PageHeader, ProgressBar, StatusChip } from "@/components/ui/kit";
import { NewGoalButton, UpdateGoalButton } from "@/components/performance/GoalDialogs";

export const metadata: Metadata = { title: "My goals" };

type Goals = { goals: Goal[]; summary: { total: number; completed: number; atRisk: number; averageProgress: number } };

const BAR: Record<string, string> = { AT_RISK: "bg-warning", BEHIND: "bg-error", COMPLETED: "bg-success" };

export default async function MyGoalsPage({ searchParams }: PageProps<"/performance">) {
  const { filter } = await searchParams;
  const data = await serverApiOr<Goal[] | Goals | null>("api/v1/performance/goals/me", null);
  if (!data) return <Page><EmptyState icon="badge" title="No employee profile" body="Goals need an employee record linked to your login." /></Page>;
  const f = typeof filter === "string" ? filter : "all";
  const allGoals: Goal[] = Array.isArray(data) ? data : ((data as Goals).goals ?? []);
  const goals: Goal[] = allGoals.filter((g: Goal) => (f === "active" ? g.status !== "COMPLETED" : f === "completed" ? g.status === "COMPLETED" : true));
  const completedCount = allGoals.filter((g: Goal) => g.status === "COMPLETED").length;
  const avgProgress = allGoals.length ? Math.round(allGoals.reduce((sum: number, g: Goal) => sum + (g.progress || 0), 0) / allGoals.length) : 0;
  const summary = {
    total: allGoals.length,
    completed: completedCount,
    averageProgress: avgProgress,
    atRisk: 0,
  };
  const today = new Date().toISOString().slice(0, 10);

  return (
    <Page>
      <PageHeader title="My Goals" subtitle="Track your professional development and targets." actions={<NewGoalButton />} />

      <div className="mb-lg flex flex-col justify-between gap-md sm:flex-row sm:items-center">
        <div className="flex gap-xs">
          {[["all", "All Goals"], ["active", "Active"], ["completed", "Completed"]].map(([k, l]) => (
            <Link key={k} href={`?filter=${k}`} className={`rounded-full px-md py-1 font-headline text-footnote ${f === k ? "bg-secondary-container text-on-secondary-container" : "bg-surface-container-high text-on-surface-variant hover:bg-surface-variant"}`}>
              {l}
            </Link>
          ))}
        </div>
        <p className="font-footnote text-footnote text-on-surface-variant">
          {summary.completed}/{summary.total} complete · average progress {summary.averageProgress}%{summary.atRisk ? ` · ${summary.atRisk} need attention` : ""}
        </p>
      </div>

      {goals.length ? (
        <div className="grid grid-cols-1 gap-gutter md:grid-cols-2">
          {goals.map((g: Goal) => {
            const done = g.status === "COMPLETED";
            const overdue = !done && g.dueDate && g.dueDate.slice(0, 10) < today;
            return (
              <article key={g.id} className={`flex flex-col rounded-xl border border-outline-variant/50 p-md card-shadow ${done ? "bg-surface-container-low opacity-80" : "bg-surface-container-lowest"}`}>
                <div className="mb-sm flex items-start justify-between gap-sm">
                  <h2 className={`font-headline text-headline text-on-surface ${done ? "line-through" : ""}`}>{g.title}</h2>
                  <StatusChip status={overdue ? "BEHIND" : g.status} label={overdue ? "Overdue" : undefined} />
                </div>
                <p className="mb-md flex items-center gap-xs font-footnote text-footnote text-on-surface-variant">
                  <span className="material-symbols-outlined text-[16px]">{done ? "check_circle" : "event"}</span>
                  {g.dueDate ? `Due ${fmtDate(g.dueDate)}` : "No due date"}
                  {g.category && <span className="rounded-full bg-surface-container-high px-sm">{titleCase(g.category)}</span>}
                </p>
                {g.keyResults && g.keyResults.length > 0 && (
                  <ul className="mb-md flex flex-col gap-xs">
                    {g.keyResults.map((k: { title: string; current: number; target: number; unit?: string }, i: number) => (
                      <li key={i} className="flex justify-between font-footnote text-footnote text-on-surface-variant">
                        <span>{k.title}</span>
                        <span className="tabular-nums text-on-surface">{k.current}/{k.target}{k.unit ?? ""}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-auto">
                  <div className="mb-xs flex justify-between font-footnote text-footnote">
                    <span className="text-on-surface-variant">Progress</span>
                    <span className="font-semibold text-on-surface">{g.progress}%</span>
                  </div>
                  <ProgressBar value={g.progress} tone={BAR[g.status] ?? "bg-primary-container"} />
                  {!done && (
                    <div className="mt-sm flex justify-end">
                      <UpdateGoalButton goal={g} />
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState icon="flag" title={f === "completed" ? "No completed goals yet" : "No goals yet"} body="Goals help you and your manager track what matters this cycle." />
      )}
    </Page>
  );
}
