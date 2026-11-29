"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { useToast } from "@/components/ui/Toast";

export const ROLES = [
  ["ADMIN", "Admin"],
  ["HR_MANAGER", "HR manager"],
  ["HR_OFFICER", "HR officer"],
  ["FINANCE", "Finance"],
  ["MANAGER", "Manager"],
  ["EMPLOYEE", "Employee"],
  ["RECRUITER", "Recruiter"],
  ["HIRING_MANAGER", "Hiring manager"],
  ["INTERVIEWER", "Interviewer"],
  ["GUEST", "Guest"],
] as const;

/** Inline role change; the API signs the user out so the new role takes effect. */
export function RoleSelect({ userId, role, disabled }: { userId: string; role: string; disabled?: boolean }) {
  const router = useRouter();
  const toast = useToast();
  const [value, setValue] = useState(role);
  const [busy, setBusy] = useState(false);

  async function change(next: string) {
    const previous = value;
    setValue(next);
    setBusy(true);
    try {
      await api(`api/v1/organizations/me/members/${userId}/role`, { method: "PATCH", json: { role: next } });
      toast("Role updated. They'll be asked to sign in again.", "success");
      router.refresh();
    } catch (e) {
      setValue(previous);
      toast((e as Error).message, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <select value={value} disabled={disabled || busy} onChange={(e) => change(e.target.value)} aria-label="Role" className="rounded-lg border border-outline-variant bg-surface-container-lowest py-1 pl-2 pr-7 font-body text-footnote text-on-surface disabled:opacity-60">
      {ROLES.map(([k, l]) => (
        <option key={k} value={k}>{l}</option>
      ))}
    </select>
  );
}
