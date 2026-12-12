"use client";

import { lazy, Suspense, useRef, useState, type ReactElement } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUp, ArrowUpRight, MessageCircleMore, X } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };

const prompts = [
  "What AI projects has he built?",
  "Where has he worked?",
  "Which awards has he won?",
];

const ChatMarkdown = lazy(() => import("./ChatMarkdown").then(mod => ({ default: mod.ChatMarkdown })));

// Markdown can finish loading after the first answer arrives.
function followTranscript(transcript: HTMLDivElement) {
  const observer = new ResizeObserver(() => {
    transcript.scrollTop = transcript.scrollHeight;
  });
  if (transcript.firstElementChild) observer.observe(transcript.firstElementChild);
  return () => observer.disconnect();
}

export default function ChatPanel({ children, open, setOpen }: {
  children: ReactElement;
  open: boolean;
  setOpen: (value: boolean) => void;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  async function requestReply(history: Message[]) {
    if (loading) return;
    setError("");
    setLoading(true);
    inputRef.current?.focus({ preventScroll: true });
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-10) }),
      });
      const data = await res.json();
      if (!res.ok || typeof data.reply !== "string" || !data.reply.trim()) {
        setError(
          typeof data.error?.message === "string" && res.status !== 500
            ? data.error.message
            : "The assistant couldn’t answer just now."
        );
        return;
      }
      setMessages([...history, { role: "assistant", content: data.reply }]);
    } catch {
      setError("Couldn’t connect to the assistant. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  function sendMessage(question: string) {
    if (loading || !question.trim()) return;
    const next: Message[] = [...messages, { role: "user", content: question.trim() }];
    setMessages(next);
    setInput("");
    void requestReply(next);
  }

  return (
    <Dialog.Root modal={false} open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>{children}</Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Content
          className="fixed top-20 right-4 z-40 flex max-h-[calc(100dvh-7.5rem)] w-[calc(100%-2rem)] max-w-96 flex-col overflow-hidden rounded-[18px] border border-border bg-card text-foreground shadow-[0_16px_56px_#10203930] motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-2 motion-safe:duration-150 sm:top-[clamp(5rem,6.6vw,6.5rem)] sm:right-[max(6%,50vw-40rem)] [@media(max-height:440px)]:top-3 [@media(max-height:440px)]:max-h-[calc(100dvh-1.5rem)]"
          onOpenAutoFocus={(event) => {
            if (window.matchMedia("(pointer: fine)").matches) {
              event.preventDefault();
              inputRef.current?.focus({ preventScroll: true });
            }
          }}
        >
          <header className="flex shrink-0 items-center gap-3 border-b border-border px-5 py-4">
            <MessageCircleMore size={26} className="shrink-0 text-primary" aria-hidden />
            <div className="mr-auto">
              <Dialog.Title className="text-lg leading-6 font-semibold tracking-tight">
                Ask about Haoming
              </Dialog.Title>
              <Dialog.Description className="text-xs text-muted-foreground">
                AI portfolio assistant
              </Dialog.Description>
            </div>
            <Dialog.Close
              aria-label="Close assistant"
              className="-mr-2 grid size-10 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-muted"
            >
              <X size={20} aria-hidden />
            </Dialog.Close>
          </header>

          <div
            ref={followTranscript}
            role="log"
            aria-label="Conversation"
            tabIndex={0}
            className="min-h-0 max-h-[22rem] overflow-y-auto overscroll-contain p-4 text-sm leading-relaxed focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary"
          >
            <div className="flex flex-col items-start gap-3">
              {messages.length === 0 && (
                <>
                  <p className="px-1 py-1 text-base font-medium">What would you like to know?</p>
                  <div className="grid w-full gap-2">
                    {prompts.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => sendMessage(prompt)}
                        className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl border border-border px-3 py-2 text-left transition-colors hover:border-primary hover:text-primary"
                      >
                        {prompt}
                        <ArrowUpRight size={16} className="shrink-0" aria-hidden />
                      </button>
                    ))}
                  </div>
                </>
              )}
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={message.role === "user"
                    ? "max-w-[90%] self-end rounded-xl rounded-br-sm bg-foreground px-3.5 py-2.5 text-background [overflow-wrap:anywhere]"
                    : "max-w-full rounded-xl rounded-bl-sm bg-muted px-3.5 py-2.5 [overflow-wrap:anywhere]"}
                >
                  <span className="sr-only">{message.role === "user" ? "You" : "Assistant"}</span>
                  {message.role === "assistant" ? (
                    <Suspense fallback={message.content}>
                      <ChatMarkdown content={message.content} />
                    </Suspense>
                  ) : message.content}
                </div>
              ))}
              {loading && (
                <p className="rounded-xl rounded-bl-sm bg-muted px-3.5 py-2.5 text-muted-foreground">
                  Checking the portfolio…
                </p>
              )}
              {error && (
                <div className="px-1">
                  <p>{error}</p>
                  <button
                    type="button"
                    className="cursor-pointer py-2 font-medium text-primary underline underline-offset-4"
                    onClick={() => requestReply(messages)}
                  >
                    Try again
                  </button>
                </div>
              )}
            </div>
          </div>

          <form
            className="mx-4 mb-4 flex shrink-0 items-center gap-2 rounded-xl border border-input bg-background p-1.5 pl-3 focus-within:border-primary"
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage(input);
            }}
          >
            <input
              ref={inputRef}
              className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground sm:text-sm"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              aria-label="Your question"
              placeholder="Ask a question…"
              enterKeyHint="send"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg bg-foreground text-background transition-colors enabled:hover:bg-primary disabled:cursor-default disabled:bg-muted disabled:text-muted-foreground"
            >
              <ArrowUp size={20} aria-hidden />
            </button>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
