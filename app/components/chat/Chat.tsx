"use client";

import { lazy, Suspense, useState } from "react";
import { MessageCircleMore } from "lucide-react";

const ChatPanel = lazy(() => import("./ChatPanel"));

export function Chat({ initiallyOpen = false }: { initiallyOpen?: boolean }) {
  // Mount on first use and keep the conversation alive when the panel closes.
  const [open, setOpen] = useState<boolean | null>(initiallyOpen ? true : null);
  const trigger = (
    <button
      type="button"
      data-panel={open === null ? "chat" : undefined}
      className="inline-flex h-11 w-11 items-center justify-center gap-2 rounded-full transition-colors hover:bg-foreground/10 sm:ml-3 sm:w-auto sm:border sm:border-current/25 sm:px-[1.1rem] sm:text-[0.94rem] sm:font-medium"
      title="Ask about Haoming"
      aria-label={open ? "Ask AI, close chat" : "Ask AI, open chat"}
      aria-haspopup="dialog"
      aria-expanded={!!open}
      onClick={open === null ? () => setOpen(true) : undefined}
    >
      <MessageCircleMore size={19} strokeWidth={1.7} aria-hidden />
      <span className="hidden sm:inline">Ask AI</span>
    </button>
  );

  if (open === null) return trigger;
  return (
    <Suspense fallback={trigger}>
      <ChatPanel open={open} setOpen={setOpen}>{trigger}</ChatPanel>
    </Suspense>
  );
}
