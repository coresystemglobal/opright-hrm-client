// Stitch screen "Users & Roles", backed by /api/v1/users.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession, isHrRole, serverApi } from "@/lib/server/api";
import { fullName, timeAgo, titleCase } from "@/lib/format";
import { Avatar } from "@/components/ui/Avatar";
import { ActionButton } from "@/components/ui/ActionButton";
import { Page, PageHeader, StatusChip, ghostButton } from "@/components/ui/kit";
import { RoleSelect } from "@/components/settings/RoleSelect";

export const metadata: Metadata = { title: "Users & roles" };

type Member = { id: string; email: string; firstName: string; lastName: string; avatarUrl: string | null; role: string; isActive: boolean; lastLoginAt: string | null; employee?: { id: string; jobTitle?: string; department?: { name: string } | null } | null };

export default async function UserManagementPage({ searchParams }: PageProps<"/settings/users">) {
  const session = await getSession();
  if (!isHrRole(session.user.role)) redirect("/dashboard");
  const { q, tab } = await searchParams;
  const search = typeof q === "string" ? q.toLowerCase() : "";
  const [membersRes, employeesRes] = await Promise.all([
    serverApi<{ data: Member[]; meta: { total: number } }>("api/v1/organizations/me/members?limit=100"),
    serverApi<{ data: { id: string; firstName: string; lastName: string; email: string; jobTitle?: string | null; userId?: string | null }[] }>("api/v1/employees?limit=100"),
  ]);
  const admin = session.user.role === "ADMIN";
  const allUsers = membersRes.data ?? [];
  const users = allUsers.filter((u) => !search || `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(search));
  const roleCounts: Record<string, number> = {};
  for (const u of allUsers) {
    roleCounts[u.role] = (roleCounts[u.role] ?? 0) + 1;
  }
  const withoutAccount = (employeesRes.data ?? [])
    .filter((e) => !e.userId)
    .map((e) => ({ id: e.id, firstName: e.firstName, lastName: e.lastName, email: e.email, jobTitle: e.jobTitle ?? "Employee" }));
  const showInvites = tab === "invite";

  return (
    <Page>
      <PageHeader title="Users & Roles" subtitle="Manage who can sign in and what they can do." />
      <nav className="mb-md flex gap-lg border-b border-outline-variant/60">
        {[["", `All Users (${allUsers.length})`], ["invite", `Without access (${withoutAccount.length})`]].map(([k, l]) => (
          <Link key={k} href={k ? `?tab=${k}` : "?"} className={`relative pb-sm font-headline text-headline ${(k === "invite") === showInvites ? "text-primary" : "text-on-surface-variant hover:text-on-surface"}`}>
            {l}
            {(k === "invite") === showInvites && <span className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-primary" />}
          </Link>
        ))}
      </nav>

      {!showInvites ? (
        <section className="overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow">
          <div className="flex flex-wrap items-center justify-between gap-sm border-b border-outline-variant/40 p-sm">
            <form action="" className="relative">
              <span className="material-symbols-outlined pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant">search</span>
              <input name="q" defaultValue={search} placeholder="Filter by name or email…" aria-label="Filter users" className="rounded-lg border border-outline-variant bg-surface-container-low py-1.5 pl-8 pr-2 font-body text-footnote" />
            </form>
            <p className="flex flex-wrap gap-sm font-footnote text-[12px] text-on-surface-variant">
              {Object.entries(roleCounts).map(([r, n]) => <span key={r}>{titleCase(r)}: {n}</span>)}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-surface-container-low font-footnote text-footnote text-on-surface-variant">
                <tr>
                  <th className="px-md py-sm font-semibold">User</th>
                  <th className="px-md py-sm font-semibold">Role</th>
                  <th className="px-md py-sm font-semibold">Status</th>
                  <th className="px-md py-sm font-semibold">Last active</th>
                  <th className="px-md py-sm" />
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/40 font-body text-footnote text-on-surface">
                {users.map((u) => {
                  const self = u.id === session.user.id;
                  return (
                    <tr key={u.id} className={u.isActive ? "" : "opacity-60"}>
                      <td className="px-md py-sm">
                        <span className="flex items-center gap-sm">
                          <Avatar src={u.avatarUrl} firstName={u.firstName} lastName={u.lastName} size={32} />
                          <span>
                            <span className="block font-headline text-footnote">{u.employee ? <Link href={`/people/${u.employee.id}`} className="hover:text-primary">{fullName(u)}</Link> : fullName(u)}{self && " (you)"}</span>
                            <span className="block font-footnote text-[12px] text-on-surface-variant">{u.email}</span>
                          </span>
                        </span>
                      </td>
                      <td className="px-md py-sm">{admin && !self ? <RoleSelect userId={u.id} role={u.role} /> : titleCase(u.role)}</td>
                      <td className="px-md py-sm"><StatusChip status={u.isActive ? "ACTIVE" : "DISCONNECTED"} label={u.isActive ? "Active" : "Deactivated"} /></td>
                      <td className="px-md py-sm text-on-surface-variant">{u.lastLoginAt ? timeAgo(u.lastLoginAt) : "Never"}</td>
                      <td className="px-md py-sm text-right">
                        {!self && (
                          <ActionButton path={`api/v1/organizations/me/members/${u.id}`} method="DELETE" confirm="Remove this member from the organization?" success="User removed" className={`${ghostButton} text-error`}>Remove</ActionButton>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : (
        <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow">
          <p className="border-b border-outline-variant/40 p-md font-footnote text-footnote text-on-surface-variant">These employees can&apos;t sign in yet. Open their profile and choose <strong>Give access</strong> to create a login with a temporary password.</p>
          <ul className="divide-y divide-outline-variant/40">
            {withoutAccount.map((e) => (
              <li key={e.id} className="flex items-center gap-md px-md py-sm">
                <Avatar firstName={e.firstName} lastName={e.lastName} size={32} />
                <div className="flex-1">
                  <p className="font-headline text-footnote text-on-surface">{fullName(e)}</p>
                  <p className="font-footnote text-[12px] text-on-surface-variant">{e.jobTitle} · {e.email}</p>
                </div>
                <Link href={`/people/${e.id}`} className="rounded-lg bg-primary-container px-md py-1.5 font-headline text-footnote text-on-primary-container">Give access</Link>
              </li>
            ))}
            {!withoutAccount.length && <li className="p-md text-center font-footnote text-footnote text-on-surface-variant">Everyone has a login.</li>}
          </ul>
        </section>
      )}
    </Page>
  );
}
