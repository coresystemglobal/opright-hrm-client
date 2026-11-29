// Stitch screen "AI Assistant", backed by /api/v1/assistant.
import type { Metadata } from "next";
import { getSession, serverApi, serverApiOr } from "@/lib/server/api";
import { AssistantChat } from "@/components/assistant/AssistantChat";

export const metadata: Metadata = { title: "AI assistant" };

type Conversation = { id: string; title: string; updatedAt: string; messages: { role: "user" | "assistant"; text: string; proposals: never[] }[] };

export default async function AssistantPage({ searchParams }: PageProps<"/assistant">) {
  const { c } = await searchParams;
  const [session, conversations] = await Promise.all([getSession(), serverApi<{ id: string; title: string; updatedAt: string }[]>("api/v1/assistant/conversations")]);
  const current = typeof c === "string" ? await serverApiOr<Conversation | null>(`api/v1/assistant/conversations/${c}`, null) : null;
  return (
    <AssistantChat
      key={current?.id ?? "new"}
      firstName={session.employee?.firstName ?? session.user.firstName ?? "there"}
      conversations={conversations}
      conversationId={current?.id ?? null}
      initialMessages={current?.messages ?? []}
    />
  );
}
