"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { fmtRange, timeAgo } from "@/lib/format";
import { useToast } from "@/components/ui/Toast";
import { Markdown } from "./Markdown";

type Proposal = { leaveType: string; startDate: string; endDate: string; days: number; availableBefore: number; halfDay: boolean; reason?: string };
type ProposalCard = { toolUseId: string; proposal: Proposal; confirmed: boolean };
type Message = { role: "user" | "assistant"; text: string; proposals: ProposalCard[] };
type Conversation = { id: string; title: string; updatedAt: string };

const TOOL_LABELS: Record<string, string> = {
  get_my_profile: "Checking your profile",
  get_leave_balances: "Looking up your leave balances",
  list_my_leave_requests: "Checking your leave requests",
  propose_leave_request: "Preparing a leave request",
  get_holidays: "Checking public holidays",
  get_my_payslips: "Reading your payslips",
  get_my_attendance: "Checking your attendance",
  get_my_goals_and_reviews: "Looking at your goals and reviews",
  search_directory: "Searching the directory",
  search_help_articles: "Searching the help center",
};

const SUGGESTIONS = ["How many leave days do I have left?", "Book annual leave next Monday to Wednesday", "Explain my last payslip", "Who is my manager?", "How do I reset my password?"];

export function AssistantChat({ firstName, conversations, conversationId, initialMessages }: { firstName: string; conversations: Conversation[]; conversationId: string | null; initialMessages: Message[] }) {
  const router = useRouter();
  const toast = useToast();
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [activeId, setActiveId] = useState(conversationId);
  const endRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, status]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const patchLast = (fn: (m: Message) => Message) => setMessages((list) => [...list.slice(0, -1), fn(list[list.length - 1])]);

  async function send(text: string) {
    const message = text.trim();
    if (!message || streaming) return;
    setInput("");
    setStreaming(true);
    setMessages((list) => [...list, { role: "user", text: message, proposals: [] }, { role: "assistant", text: "", proposals: [] }]);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/backend/api/v1/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, conversationId: activeId ?? undefined }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.message ?? "The assistant is unavailable right now.");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";
        for (const raw of events) {
          const data = raw.split("\n").find((l) => l.startsWith("data: "))?.slice(6);
          if (!data) continue;
          const event = JSON.parse(data);
          if (event.type === "conversation") {
            if (!activeId) {
              setActiveId(event.id);
              window.history.replaceState(null, "", `/assistant?c=${event.id}`);
            }
          } else if (event.type === "text") {
            setStatus(null);
            patchLast((m) => ({ ...m, text: m.text + event.delta }));
          } else if (event.type === "tool") {
            setStatus(TOOL_LABELS[event.name] ?? "Working");
          } else if (event.type === "proposal") {
            patchLast((m) => ({ ...m, proposals: [...m.proposals, { toolUseId: event.toolUseId, proposal: event.proposal, confirmed: false }] }));
          } else if (event.type === "error") {
            patchLast((m) => ({ ...m, text: m.text || event.message }));
          }
        }
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") patchLast((m) => ({ ...m, text: m.text || (e as Error).message }));
    } finally {
      setStreaming(false);
      setStatus(null);
      router.refresh(); // update the conversation list
    }
  }

  async function confirm(card: ProposalCard) {
    try {
      await api(`api/v1/assistant/conversations/${activeId}/proposals/${card.toolUseId}/confirm`, { method: "POST", json: {} });
      setMessages((list) => list.map((m) => ({ ...m, proposals: m.proposals.map((p) => (p.toolUseId === card.toolUseId ? { ...p, confirmed: true } : p)) })));
      toast("Leave request submitted. Your manager has been notified.", "success");
    } catch (e) {
      toast((e as Error).message, "error");
    }
  }

  return (
    <div className="grid h-[calc(100vh-4rem)] grid-cols-1 lg:grid-cols-[16rem_1fr]">
      <aside className="hidden flex-col border-r border-outline-variant/50 bg-surface-container-low p-sm lg:flex">
        <Link href="/assistant" className="mb-sm flex items-center justify-center gap-xs rounded-lg bg-primary-container py-2 font-headline text-footnote text-on-primary-container">
          <span className="material-symbols-outlined text-[18px]">add</span>New chat
        </Link>
        <ul className="flex flex-1 flex-col gap-0.5 overflow-y-auto">
          {conversations.map((c) => (
            <li key={c.id}>
              <Link href={`/assistant?c=${c.id}`} className={`block rounded-lg px-sm py-xs ${c.id === activeId ? "bg-surface-container-highest" : "hover:bg-surface-container-high"}`}>
                <span className="block truncate font-body text-footnote text-on-surface">{c.title}</span>
                <span className="block font-footnote text-[11px] text-on-surface-variant">{timeAgo(c.updatedAt)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </aside>

      <section className="flex min-h-0 flex-col">
        <header className="flex items-center gap-sm border-b border-outline-variant/40 px-md py-sm">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary-container to-secondary text-white">
            <span className="material-symbols-outlined fill text-[20px]">auto_awesome</span>
          </span>
          <div>
            <h1 className="font-headline text-headline text-on-surface">Opright AI Assistant</h1>
            <p className="flex items-center gap-1 font-footnote text-[12px] text-success"><span className="h-1.5 w-1.5 rounded-full bg-success" />Online · sees only your own HR records</p>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto px-md py-lg" aria-live="polite">
          <div className="mx-auto flex max-w-[48rem] flex-col gap-md">
            {!messages.length && (
              <div className="py-xl text-center">
                <p className="font-title-2 text-title-2 text-on-surface">Hi {firstName}! How can I help today?</p>
                <p className="mt-xs font-body text-body text-on-surface-variant">Ask about your leave, pay, attendance, goals or company policies.</p>
              </div>
            )}
            {messages.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="toast-in ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-primary-container px-md py-sm font-body text-body text-on-primary-container">{m.text}</div>
              ) : (
                <div key={i} className="toast-in flex max-w-[92%] gap-sm">
                  <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-fixed text-primary"><span className="material-symbols-outlined fill text-[16px]">auto_awesome</span></span>
                  <div className="min-w-0 flex-1">
                    {(m.text || (!streaming || i !== messages.length - 1)) && (
                      <div className="rounded-2xl rounded-tl-md border border-outline-variant/40 bg-surface-container-lowest px-md py-sm font-body text-body text-on-surface">
                        {m.text ? <Markdown text={m.text} /> : <span className="text-on-surface-variant">…</span>}
                      </div>
                    )}
                    {m.proposals.map((p) => (
                      <div key={p.toolUseId} className="toast-in mt-sm rounded-xl border border-primary-container/40 bg-primary-fixed/30 p-md">
                        <p className="mb-xs flex items-center gap-xs font-headline text-footnote text-primary"><span className="material-symbols-outlined text-[18px]">event_available</span>Leave request ready</p>
                        <p className="font-headline text-headline text-on-surface">{p.proposal.leaveType}: {p.proposal.days} day{p.proposal.days === 1 ? "" : "s"}</p>
                        <p className="font-footnote text-footnote text-on-surface-variant">
                          {fmtRange(p.proposal.startDate, p.proposal.endDate)}{p.proposal.halfDay ? " (half day)" : ""} · {p.proposal.availableBefore} days available
                          {p.proposal.reason ? ` · “${p.proposal.reason}”` : ""}
                        </p>
                        {p.confirmed ? (
                          <p className="mt-sm flex items-center gap-xs font-headline text-footnote text-success"><span className="material-symbols-outlined fill text-[18px]">check_circle</span>Submitted</p>
                        ) : (
                          <div className="mt-sm flex gap-sm">
                            <button type="button" onClick={() => confirm(p)} className="rounded-lg bg-primary-container px-md py-1.5 font-headline text-footnote text-on-primary-container">Submit request</button>
                            <Link href="/leave/request" className="rounded-lg px-md py-1.5 font-headline text-footnote text-primary hover:bg-surface-container-high">Edit in Leave</Link>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ),
            )}
            {streaming && (
              <p className="flex items-center gap-sm pl-10 font-footnote text-footnote text-on-surface-variant">
                <span className="flex gap-1">
                  {[0, 1, 2].map((d) => <span key={d} className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-primary" style={{ animationDelay: `${d * 0.2}s` }} />)}
                </span>
                {status ?? "Thinking"}…
              </p>
            )}
            <div ref={endRef} />
          </div>
        </div>

        <div className="border-t border-outline-variant/40 bg-surface/80 px-md py-sm backdrop-blur">
          <div className="mx-auto max-w-[48rem]">
            {!messages.length && (
              <div className="mb-sm flex flex-wrap gap-xs">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" onClick={() => send(s)} className="rounded-full border border-outline-variant bg-surface-container-lowest px-md py-1 font-footnote text-footnote text-on-surface hover:border-primary hover:text-primary">{s}</button>
                ))}
              </div>
            )}
            <form
              className="flex items-end gap-sm rounded-2xl border border-outline-variant bg-surface-container-lowest p-xs focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20"
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
            >
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send(input);
                  }
                }}
                rows={1}
                maxLength={4000}
                placeholder="Type a message…"
                aria-label="Message"
                className="max-h-40 flex-1 resize-none border-0 bg-transparent px-sm py-2 font-body text-body text-on-surface focus:ring-0"
              />
              {streaming ? (
                <button type="button" onClick={() => abortRef.current?.abort()} aria-label="Stop" className="rounded-xl bg-surface-container-high p-2 text-on-surface"><span className="material-symbols-outlined">stop</span></button>
              ) : (
                <button type="submit" disabled={!input.trim()} aria-label="Send" className="rounded-xl bg-primary-container p-2 text-on-primary-container disabled:opacity-40"><span className="material-symbols-outlined">send</span></button>
              )}
            </form>
            <p className="mt-xs text-center font-footnote text-[11px] text-on-surface-variant">AI can make mistakes. Check important details in the app.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
