"use client";

import { useEffect, useRef, useState } from "react";
import { LoginLink, LogoutLink, RegisterLink } from "@kinde-oss/kinde-auth-nextjs/components";
import { ArrowUpRight, Loader2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "../../lib/auth";

const messageLimit = 500;

export function Form() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isSubmittingRef = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [posted, setPosted] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const canPost = message.trim().length > 0 && message.length <= messageLimit;

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    function resize() {
      if (!textarea) return;
      textarea.style.height = "auto";
      textarea.style.height = `${textarea.scrollHeight + 2}px`;
    }
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [message, isAuthenticated]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canPost || isSubmittingRef.current) return;

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      if (response.ok) {
        setMessage("");
        setPosted(true);
        window.dispatchEvent(new CustomEvent("guestbook-updated"));
      } else if (response.status === 401) {
        window.location.href = "/api/auth/login";
      } else {
        const data = await response.json();
        setError(data.error || "Couldn’t post your note. Please try again.");
      }
    } catch {
      setError("Couldn’t post your note. Please try again.");
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <div role="status">
        <span className="sr-only">Checking sign-in status…</span>
        <Skeleton className="h-5 w-full" />
        <Skeleton className="mt-2 h-5 w-1/2" />
        <Skeleton className="mt-6 h-11 w-28 rounded-full" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <p className="leading-relaxed text-muted-foreground">
          Sign in to post a public message under your name.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
          <LoginLink className="ink-button">
            Sign in <ArrowUpRight size={17} aria-hidden />
          </LoginLink>
          <RegisterLink className="text-link">Sign up</RegisterLink>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-sm">
        <p className="text-muted-foreground [overflow-wrap:anywhere]">
          Signed in as <span className="font-medium text-foreground">{user?.username || "User"}</span>
        </p>
        <LogoutLink className="py-2 text-primary underline-offset-4 hover:underline">
          Sign out
        </LogoutLink>
      </div>
      <form onSubmit={handleSubmit} className="space-y-3">
        <Label htmlFor="guestbook-message">Public message</Label>
        <Textarea
          ref={textareaRef}
          id="guestbook-message"
          name="message"
          required
          maxLength={messageLimit}
          readOnly={isSubmitting}
          aria-describedby="guestbook-limit"
          className="mt-2 max-h-72 min-h-32 overflow-y-auto rounded-xl bg-background p-3 leading-relaxed shadow-none"
          value={message}
          onChange={(event) => {
            setMessage(event.target.value);
            setPosted(false);
            setError("");
          }}
        />
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span id="guestbook-limit" className="text-xs text-muted-foreground tabular-nums">
            {message.length} / {messageLimit} characters
          </span>
          <button
            type="submit"
            className="ink-button disabled:opacity-50"
            disabled={!canPost || isSubmitting}
          >
            {isSubmitting ? (
              <><Loader2 size={16} className="motion-safe:animate-spin" aria-hidden /> Posting…</>
            ) : "Post note"}
          </button>
        </div>
        {posted && <p role="status" className="text-sm">Your note has been posted.</p>}
      </form>
    </>
  );
}
