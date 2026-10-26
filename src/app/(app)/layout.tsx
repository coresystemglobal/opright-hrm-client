import { AppShell } from "@/components/shell/AppShell";
import { getSession, serverApiOr } from "@/lib/server/api";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  const [{ user, employee }, unread] = await Promise.all([
    getSession(),
    serverApiOr<{ count: number }>("api/v1/notifications/unread-count", { count: 0 }),
  ]);
  const session = {
    userId: user.id,
    role: user.role,
    email: user.email,
    employeeId: employee?.id ?? null,
    firstName: employee?.firstName ?? user.email.split("@")[0],
    lastName: employee?.lastName ?? "",
    jobTitle: employee?.jobTitle ?? null,
    avatarUrl: employee?.avatarUrl ?? null,
  };
  return (
    <AppShell session={session} unread={unread.count}>
      {children}
    </AppShell>
  );
}
