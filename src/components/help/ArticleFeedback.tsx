"use client";

import { useState } from "react";
import { api } from "@/lib/api";

export function ArticleFeedback({ articleId }: { articleId: string }) {
  const [sent, setSent] = useState<null | boolean>(null);
  async function vote(helpful: boolean) {
    setSent(helpful);
    await api(`api/v1/help/articles/${articleId}/feedback`, { method: "POST", json: { helpful } }).catch(() => setSent(null));
  }
  if (sent !== null) {
    return <p className="toast-in font-footnote text-footnote text-on-surface-variant">{sent ? "Thanks! Glad it helped." : "Thanks for the feedback. Try the AI assistant or contact HR if you're still stuck."}</p>;
  }
  return (
    <div className="flex items-center gap-sm font-footnote text-footnote text-on-surface-variant">
      Was this helpful?
      {[
        [true, "thumb_up", "Yes"],
        [false, "thumb_down", "No"],
      ].map(([v, icon, label]) => (
        <button key={label as string} type="button" onClick={() => vote(v as boolean)} className="flex items-center gap-1 rounded-full border border-outline-variant px-sm py-0.5 hover:border-primary hover:text-primary">
          <span className="material-symbols-outlined text-[16px]">{icon}</span>
          {label}
        </button>
      ))}
    </div>
  );
}
