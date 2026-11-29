// Stitch screen "Notifications", backed by /api/v1/notifications.
import type { Metadata } from "next";
import Link from "next/link";
import { serverApi } from "@/lib/server/api";
import { timeAgo } from "@/lib/format";
import type { Notification, Paged } from "@/lib/types";
import { ActionButton } from "@/components/ui/ActionButton";
import { EmptyState, Page, PageHeader, ghostButton } from "@/components/ui/kit";
import { Pagination } from "@/components/people/DirectoryControls";

export const metadata: Metadata = { title: "Notifications" };

const ICON: Record<string, [string, string]> = {
  leave_request: ["event_note", "bg-primary-fixed text-primary"],
  leave_decision: ["event_available", "bg-success/15 text-success"],
  payslip_ready: ["payments", "bg-success/15 text-success"],
  review_assigned: ["rate_review", "bg-tertiary-fixed/60 text-tertiary"],
  review_submitted: ["grading", "bg-tertiary-fixed/60 text-tertiary"],
  course_assigned: ["school", "bg-secondary-container/30 text-secondary"],
  benefit_update: ["health_and_safety", "bg-secondary-container/30 text-secondary"],
};

export default async function NotificationsPage({ searchParams }: PageProps<"/notifications">) {
  const sp = await searchParams;
  const unread = sp.filter === "unread";
  const page = Number(sp.page) || 1;
  const data = await serverApi<Paged<Notification>>(`api/v1/notifications?page=${page}&limit=20${unread ? "&unreadOnly=true" : ""}`);
  const hasUnread = data.data.some((n) => !n.isRead);

  return (
    <Page>
      <PageHeader
        title="Notifications"
        actions={hasUnread || unread ? <ActionButton path="api/v1/notifications/read-all" success="All caught up" className={ghostButton}>Mark all as read</ActionButton> : undefined}
      />
      <nav className="mb-md flex gap-lg border-b border-outline-variant/60">
        {[["all", "All"], ["unread", "Unread"]].map(([k, l]) => (
          <Link key={k} href={k === "all" ? "?" : "?filter=unread"} className={`relative pb-sm font-headline text-headline ${(k === "unread") === unread ? "text-primary" : "text-on-surface-variant hover:text-on-surface"}`}>
            {l}
            {(k === "unread") === unread && <span className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-primary" />}
          </Link>
        ))}
      </nav>
      {data.data.length ? (
        <ul className="flex flex-col gap-sm">
          {data.data.map((n) => {
            const [icon, tint] = ICON[n.type] ?? ["notifications", "bg-surface-container-high text-on-surface-variant"];
            return (
              <li key={n.id} data-animate-row className={`flex items-start gap-md rounded-xl border p-md transition-colors ${n.isRead ? "border-outline-variant/40 bg-surface-container-lowest" : "border-primary-container/30 bg-primary-fixed/20"}`}>
                <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${tint}`}>
                  <span className="material-symbols-outlined text-[20px]">{icon}</span>
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-md">
                    <p className={`font-headline text-headline text-on-surface ${n.isRead ? "font-normal" : ""}`}>
                      {!n.isRead && <span className="mr-xs inline-block h-2 w-2 rounded-full bg-primary-container align-middle" />}
                      {n.title}
                    </p>
                    <span className="shrink-0 font-footnote text-footnote text-on-surface-variant">{timeAgo(n.createdAt)}</span>
                  </div>
                  <p className="font-body text-footnote text-on-surface-variant">{n.message}</p>
                  <div className="mt-xs flex gap-sm">
                    {n.metadata.link && (
                      <Link href={n.metadata.link} className="font-headline text-footnote text-primary hover:underline">Open</Link>
                    )}
                    {!n.isRead && (
                      <ActionButton path={`api/v1/notifications/${n.id}/read`} className="font-headline text-footnote text-on-surface-variant hover:text-on-surface">Mark as read</ActionButton>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState icon="notifications_off" title={unread ? "No unread notifications" : "No notifications yet"} body="Approvals, payslips and review updates will appear here." />
      )}
      {data.meta.totalPages > 1 && <Pagination {...data.meta} noun="notifications" />}
    </Page>
  );
}
