import { AppShell } from "@/components/shell/AppShell";
import { getSession, serverApiOr } from "@/lib/server/api";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const [{ user, employee }, notifs] = await Promise.all([
    getSession(),
    serverApiOr<{ meta?: { unreadCount?: number } }>("api/v1/notifications?limit=1", { meta: { unreadCount: 0 } }),
  ]);
  const session = {
    userId: user.id,
    role: user.role,
    email: user.email,
    employeeId: employee?.id ?? null,
    firstName: employee?.firstName ?? user.firstName ?? user.email.split("@")[0],
    lastName: employee?.lastName ?? user.lastName ?? "",
    jobTitle: employee?.jobTitle ?? null,
    avatarUrl: employee?.avatarUrl ?? user.avatarUrl ?? null,
  };
  return (
    <AppShell session={session} unread={notifs?.meta?.unreadCount ?? 0}>
      {children}
    </AppShell>
  );
}
