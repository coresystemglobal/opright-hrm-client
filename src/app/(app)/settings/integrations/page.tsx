// Stitch screen "Integrations" — directory is static; API keys & webhooks via /api/v1/settings.
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession, isHrRole, serverApiOr } from "@/lib/server/api";
import IntegrationsUI from "./IntegrationsUI";

export const metadata: Metadata = { title: "Integrations" };

type Props = React.ComponentProps<typeof IntegrationsUI>;

const FALLBACK_DIR: Props["initialDirectory"] = {
  apps: [
    { provider: "slack", name: "Slack", category: "Chat", available: true, description: "Send announcements and notifications to Slack channels.", connection: null },
    { provider: "teams", name: "Microsoft Teams", category: "Chat", available: true, description: "Notify Microsoft Teams channels about team events.", connection: null },
  ],
  events: ["employee.created", "leave.requested", "leave.approved", "payroll.paid"],
};

export default async function IntegrationsPage() {
  const session = await getSession();
  if (!isHrRole(session.user.role)) redirect("/dashboard");
  const [apiKeys, webhooks] = await Promise.all([
    serverApiOr<Props["initialApiKeys"]>("api/v1/settings/api-keys", []),
    serverApiOr<Props["initialWebhooks"]>("api/v1/settings/webhooks", []),
  ]);
  return <IntegrationsUI initialDirectory={FALLBACK_DIR} initialApiKeys={apiKeys} initialWebhooks={webhooks} />;
}
