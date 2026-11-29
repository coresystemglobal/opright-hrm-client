"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { EmployeeDetail } from "@/lib/types";
import { api } from "@/lib/api";
import { titleCase } from "@/lib/format";
import { useToast } from "@/components/ui/Toast";
import { EmployeeForm } from "@/components/people/EmployeeForm";
import { primaryButton, secondaryButton } from "@/components/ui/kit";

type Task = { id: string; title: string; description: string | null; category: string; completedAt: string | null };

const HELP: Record<string, { icon: string; body: string; link?: { href: string; label: string } }> = {
  paperwork: { icon: "description", body: "Fill in your details below. Your bank details are used for payroll and are only visible to you and HR." },
  it_setup: { icon: "laptop_mac", body: "Collect your laptop and set up your work accounts. Tick this off once you can sign in to everything you need." },
  introductions: { icon: "waving_hand", body: "Say hello to your manager and team. The directory shows who's who.", link: { href: "/people", label: "Open directory" } },
  training: { icon: "school", body: "Complete the mandatory courses assigned to you.", link: { href: "/training/my", label: "Go to My Learning" } },
};

export function OnboardingWizard({ firstName, tasks, employee }: { firstName: string; tasks: Task[]; employee: EmployeeDetail }) {
  const router = useRouter();
  const toast = useToast();
  const [list, setList] = useState(tasks);
  const [selected, setSelected] = useState(tasks.find((t) => !t.completedAt)?.id ?? tasks[0]?.id);
  const [busy, setBusy] = useState(false);
  const done = list.filter((t) => t.completedAt).length;
  const pct = list.length ? Math.round((done / list.length) * 100) : 100;
  const task = list.find((t) => t.id === selected);
  const help = task ? HELP[task.category] ?? { icon: "task_alt", body: task.description ?? "" } : null;

  async function toggle(t: Task, complete: boolean) {
    setBusy(true);
    try {
      await api(`api/v1/onboarding-tasks/${t.id}/${complete ? "complete" : "reopen"}`, { method: "POST", json: {} });
      const next = list.map((x) => (x.id === t.id ? { ...x, completedAt: complete ? new Date().toISOString() : null } : x));
      setList(next);
      if (complete) {
        const remaining = next.filter((x) => !x.completedAt);
        if (!remaining.length) toast("Onboarding complete. Welcome aboard! 🎉", "success");
        else setSelected(remaining[0].id);
      }
      router.refresh();
    } catch (e) {
      toast((e as Error).message, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-lg px-margin-mobile py-lg md:px-margin-desktop lg:grid-cols-[20rem_1fr]">
      <aside className="flex flex-col gap-md">
        <div>
          <h1 className="font-title-2 text-title-2 text-on-surface">Welcome aboard, {firstName}!</h1>
          <p className="font-body text-footnote text-on-surface-variant">Let&apos;s get you set up. Complete the steps below to finish your onboarding.</p>
        </div>
        <div>
          <div className="mb-1 flex justify-between font-footnote text-footnote">
            <span className="font-semibold text-primary">{pct}% Completed</span>
            <span className="text-on-surface-variant">{done} of {list.length} steps</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface-container-high">
            <div className="h-full rounded-full bg-primary-container transition-[width] duration-500" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <ol className="flex flex-col gap-xs">
          {list.map((t) => {
            const active = t.id === selected;
            return (
              <li key={t.id}>
                <button type="button" onClick={() => setSelected(t.id)} className={`flex w-full items-start gap-sm rounded-xl border p-sm text-left transition-colors ${active ? "border-2 border-primary-container bg-primary-fixed/30" : "border-outline-variant/40 bg-surface-container-lowest hover:bg-surface-container-low"}`}>
                  <span className={`material-symbols-outlined mt-0.5 ${t.completedAt ? "fill text-success" : active ? "text-primary" : "text-outline"}`}>{t.completedAt ? "check_circle" : active ? "radio_button_checked" : "radio_button_unchecked"}</span>
                  <span>
                    <span className={`block font-headline text-footnote ${t.completedAt ? "text-on-surface-variant line-through" : "text-on-surface"}`}>{t.title}</span>
                    <span className="block font-footnote text-[12px] text-on-surface-variant">{titleCase(t.category)}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </aside>

      <main className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg card-shadow">
        {!list.length ? (
          <p className="text-on-surface-variant">You have no onboarding tasks. You&apos;re all set!</p>
        ) : pct === 100 && !task?.completedAt === false && done === list.length ? (
          <div className="flex flex-col items-center py-2xl text-center">
            <span className="pop-in mb-md flex h-20 w-20 items-center justify-center rounded-full bg-success/15 text-success"><span className="material-symbols-outlined fill text-[48px]">celebration</span></span>
            <h2 className="font-title-2 text-title-2 text-on-surface">You&apos;re all set!</h2>
            <p className="mb-lg font-body text-body text-on-surface-variant">Every onboarding step is done.</p>
            <Link href="/dashboard/employee" className={primaryButton}>Go to my dashboard</Link>
          </div>
        ) : task && help ? (
          <div key={task.id} className="toast-in flex flex-col gap-lg">
            <div className="flex items-start gap-md">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-fixed text-primary"><span className="material-symbols-outlined">{help.icon}</span></span>
              <div>
                <h2 className="font-title-2 text-title-2 text-on-surface">{task.title}</h2>
                <p className="font-body text-body text-on-surface-variant">{task.description ?? help.body}</p>
              </div>
            </div>
            {task.category === "paperwork" && !task.completedAt && (
              <EmployeeForm employee={employee} departments={[]} managers={[]} mode="self" />
            )}
            {help.link && <Link href={help.link.href} className={`${secondaryButton} self-start`}>{help.link.label}</Link>}
            <div className="flex justify-end gap-sm border-t border-outline-variant/40 pt-md">
              {task.completedAt ? (
                <button type="button" disabled={busy} onClick={() => toggle(task, false)} className={secondaryButton}>Mark as not done</button>
              ) : (
                <button type="button" disabled={busy} onClick={() => toggle(task, true)} className={primaryButton}>
                  <span className="material-symbols-outlined text-[18px]">check</span>
                  Mark step complete
                </button>
              )}
            </div>
          </div>
        ) : null}
      </main>
    </div>
  );
}
