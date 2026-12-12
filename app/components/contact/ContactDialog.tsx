"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, CheckCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useContact } from "./ContactProvider";

const TOPICS = [
  { value: "technical", label: "Technical opportunity" },
  { value: "website", label: "Website or product project" },
  { value: "collaboration", label: "Project collaboration" },
  { value: "other", label: "Other" },
] as const;

const BUDGETS = [
  { value: "", label: "Select if relevant" },
  { value: "under_1k", label: "Under $1k" },
  { value: "1k_5k", label: "$1k–$5k" },
  { value: "5k_15k", label: "$5k–$15k" },
  { value: "15k_plus", label: "$15k+" },
  { value: "not_sure", label: "Not sure" },
  { value: "contribution", label: "Open to contribution" },
] as const;

const emptyForm = {
  name: "",
  email: "",
  organisation: "",
  topic: "",
  launchDate: "",
  budget: "",
  involved: "",
  message: "",
  website: "",
};

const fieldClass =
  "h-11 rounded-xl border border-input bg-background px-3 text-base text-foreground shadow-none outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 dark:bg-background md:text-sm";
const selectClass = `${fieldClass} w-full min-w-0 cursor-pointer scheme-light dark:scheme-dark`;
const actionClass =
  "h-12 cursor-pointer rounded-xl bg-foreground text-base font-semibold text-background shadow-none transition-colors hover:bg-primary hover:text-primary-foreground";

export function ContactDialog() {
  const { open, setOpen } = useContact();
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [showMessageHint, setShowMessageHint] = useState(false);
  const previousFocus = useRef<HTMLElement | null>(null);
  const messageField = useRef<HTMLTextAreaElement>(null);

  const isProject = form.topic === "website";
  const messageLength = form.message.trim().length;
  const messageTooShort = messageLength < 20;
  const messageNeedsDetail = showMessageHint && messageTooShort;

  const setField = (key: keyof typeof emptyForm, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;

    if (messageTooShort) {
      setShowMessageHint(true);
      messageField.current?.focus();
      return;
    }

    setShowMessageHint(false);
    setStatus("sending");
    setError(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setStatus("error");
        setError(typeof data.error === "string" ? data.error : "Could not send. Please try again.");
        return;
      }
      setStatus("success");
      setForm(emptyForm);
    } catch {
      setStatus("error");
      setError("Could not send. Please try again.");
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next && status !== "sending") {
          setStatus("idle");
          setError(null);
          setShowMessageHint(false);
        }
      }}
    >
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto overscroll-contain rounded-[18px] border-border bg-card p-5 text-foreground sm:max-w-xl sm:p-8 [&>button]:cursor-pointer [&>button]:hover:bg-muted"
        onOpenAutoFocus={(event) => {
          previousFocus.current = document.activeElement as HTMLElement;
          if (window.matchMedia("(pointer: coarse)").matches) {
            event.preventDefault();
            (event.currentTarget as HTMLElement).focus();
          }
        }}
        onCloseAutoFocus={(event) => {
          if (previousFocus.current?.isConnected) {
            event.preventDefault();
            previousFocus.current.focus({ preventScroll: true });
          }
        }}
      >
        {status === "success" ? (
          <div className="flex flex-col items-center gap-5 py-8">
            <CheckCircle className="size-12 text-primary" aria-hidden />
            <DialogHeader className="items-center text-center" role="status">
              <DialogTitle className="text-2xl">Message sent</DialogTitle>
              <DialogDescription>
                Thanks for reaching out. I’ll reply by email.
              </DialogDescription>
            </DialogHeader>
            <DialogClose asChild>
              <Button autoFocus className={`${actionClass} px-8`}>Done</Button>
            </DialogClose>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="min-w-0">
            <DialogHeader className="mb-6 gap-2">
              <DialogTitle className="pr-10 text-3xl font-bold tracking-tight">Get in touch</DialogTitle>
              <DialogDescription className="text-pretty leading-relaxed">
                Tell me what you have in mind. I’ll reply by email.
              </DialogDescription>
            </DialogHeader>
            <fieldset disabled={status === "sending"} className="grid min-w-0 gap-5">
              <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
                <div className="grid min-w-0 gap-2">
                  <Label htmlFor="contact-name">Your name</Label>
                  <Input
                    id="contact-name"
                    name="name"
                    required
                    maxLength={80}
                    autoComplete="name"
                    autoCapitalize="words"
                    enterKeyHint="next"
                    value={form.name}
                    onChange={(e) => setField("name", e.target.value)}
                    className={fieldClass}
                  />
                </div>
                <div className="grid min-w-0 gap-2">
                  <Label htmlFor="contact-email">Email</Label>
                  <Input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    maxLength={120}
                    autoComplete="email"
                    inputMode="email"
                    enterKeyHint="next"
                    value={form.email}
                    onChange={(e) => setField("email", e.target.value)}
                    className={fieldClass}
                  />
                </div>
                <div className="grid min-w-0 gap-2">
                  <Label htmlFor="contact-org">
                    Organisation <span className="font-normal text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="contact-org"
                    name="organisation"
                    autoComplete="organization"
                    enterKeyHint="next"
                    maxLength={120}
                    value={form.organisation}
                    onChange={(e) => setField("organisation", e.target.value)}
                    className={fieldClass}
                  />
                </div>
                <div className="grid min-w-0 gap-2">
                  <Label htmlFor="contact-topic">What is this about?</Label>
                  <select
                    id="contact-topic"
                    name="topic"
                    required
                    value={form.topic}
                    onChange={(e) => setField("topic", e.target.value)}
                    className={selectClass}
                  >
                    <option value="" disabled>Choose a topic</option>
                    {TOPICS.map((topic) => (
                      <option key={topic.value} value={topic.value}>
                        {topic.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {isProject && (
                <fieldset className="min-w-0 rounded-xl border border-border bg-muted/40 px-3 pt-2 pb-4 sm:px-4">
                  <legend className="px-1 text-sm font-medium">
                    Project details <span className="font-normal text-muted-foreground">(optional)</span>
                  </legend>

                  <div className="grid items-start gap-3 pt-2 sm:grid-cols-2 sm:gap-4">
                    <div className="grid min-w-0 gap-2">
                      <Label htmlFor="contact-launch">Target launch date</Label>
                      <Input
                        id="contact-launch"
                        name="launchDate"
                        type="date"
                        value={form.launchDate}
                        onChange={(e) => setField("launchDate", e.target.value)}
                        className={fieldClass}
                      />
                    </div>
                    <div className="grid min-w-0 gap-2">
                      <Label htmlFor="contact-budget">Budget range</Label>
                      <select
                        id="contact-budget"
                        name="budget"
                        value={form.budget}
                        onChange={(e) => setField("budget", e.target.value)}
                        className={selectClass}
                      >
                        {BUDGETS.map((item) => (
                          <option key={item.value || "blank"} value={item.value}>
                            {item.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground sm:col-span-2">
                      No budget yet? I’m open to contributing to projects I care about.
                    </p>
                    <div className="grid min-w-0 gap-2 sm:col-span-2">
                      <Label htmlFor="contact-involved">What’s involved?</Label>
                      <Textarea
                        id="contact-involved"
                        name="involved"
                        rows={3}
                        maxLength={1000}
                        value={form.involved}
                        onChange={(e) => setField("involved", e.target.value)}
                        className={`${fieldClass} min-h-20 resize-y`}
                      />
                    </div>
                  </div>
                </fieldset>
              )}

              <div className="grid min-w-0 gap-2">
                <Label htmlFor="contact-message">Message</Label>
                <Textarea
                  ref={messageField}
                  id="contact-message"
                  name="message"
                  required
                  maxLength={4000}
                  rows={4}
                  enterKeyHint="send"
                  value={form.message}
                  onChange={(e) => setField("message", e.target.value)}
                  className={`${fieldClass} min-h-28 resize-y`}
                  aria-describedby="contact-message-hint"
                  aria-invalid={messageNeedsDetail || undefined}
                />
                <p
                  id="contact-message-hint"
                  className={`text-xs ${messageNeedsDetail ? "text-destructive" : "text-muted-foreground"}`}
                  role={messageNeedsDetail ? "alert" : undefined}
                >
                  {messageNeedsDetail
                    ? "Please write at least 20 characters."
                    : messageTooShort ? "At least 20 characters" : `${form.message.length} / 4,000`}
                </p>
              </div>

              <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
                <Label htmlFor="contact-website">Website</Label>
                <Input
                  id="contact-website"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form.website}
                  onChange={(e) => setField("website", e.target.value)}
                />
              </div>

              {error && (
                <p className="text-destructive text-sm" role="alert">
                  {error}
                </p>
              )}

              <Button type="submit" disabled={status === "sending"} className={actionClass}>
                {status === "sending" ? (
                  <>
                    <Loader2 className="size-4 motion-safe:animate-spin" aria-hidden />
                    Sending…
                  </>
                ) : (
                  <>Send message <ArrowUpRight className="size-5" aria-hidden /></>
                )}
              </Button>
            </fieldset>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
