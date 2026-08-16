"use client";

import { useEffect, useState } from "react";
import { Loader2, CheckCircle, XIcon } from "lucide-react";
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

export function ContactDialog() {
  const { open, setOpen } = useContact();
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [showMessageHint, setShowMessageHint] = useState(false);

  const isProject = form.topic === "website";
  const messageTooShort = form.message.trim().length < 20;
  const messageNeedsDetail = showMessageHint && messageTooShort;

  useEffect(() => {
    if (!open) return;
    setStatus("idle");
    setError(null);
    setShowMessageHint(false);
  }, [open]);

  const setField = (key: keyof typeof emptyForm, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;

    if (messageTooShort) {
      setShowMessageHint(true);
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
      window.setTimeout(() => {
        setOpen(false);
        setStatus("idle");
      }, 1800);
    } catch {
      setStatus("error");
      setError("Could not send. Please try again.");
    }
  };

  const fieldClass = "h-11 text-base md:h-9 md:text-sm";
  const selectClass =
    "border-input bg-background text-foreground dark:bg-input/30 flex h-11 w-full rounded-md border px-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] scheme-light dark:scheme-dark md:h-9 md:text-sm [&_option]:bg-background [&_option]:text-foreground";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        showCloseButton={false}
        className={[
          "gap-0 overflow-y-auto overscroll-contain p-0",
          "max-sm:inset-0 max-sm:top-0 max-sm:left-0 max-sm:h-dvh max-sm:max-h-dvh max-sm:w-full max-sm:max-w-none",
          "max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none max-sm:border-0",
          "max-sm:pt-[env(safe-area-inset-top)] max-sm:pb-[env(safe-area-inset-bottom)]",
          "sm:max-h-[90vh] sm:max-w-xl sm:overflow-y-auto sm:rounded-xl sm:border sm:p-6",
        ].join(" ")}
      >
        {status === "success" ? (
          <div className="relative flex min-h-full flex-col items-center justify-center gap-3 px-4 py-16 text-center sm:min-h-0 sm:px-0 sm:py-10">
            <DialogClose className="ring-offset-background focus:ring-ring absolute top-3 right-3 flex size-10 items-center justify-center rounded-md opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden sm:top-0 sm:right-0 sm:size-8">
              <XIcon className="size-4" />
              <span className="sr-only">Close</span>
            </DialogClose>
            <CheckCircle className="h-10 w-10 text-primary" aria-hidden="true" />
            <DialogHeader className="items-center">
              <DialogTitle>Message sent</DialogTitle>
              <DialogDescription>
                Thanks — I’ll get back to you at the email you shared.
              </DialogDescription>
            </DialogHeader>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="px-4 pb-5 pt-3 sm:px-0 sm:pb-0 sm:pt-0">
            <div className="mb-4 flex items-start justify-between gap-3 sm:mb-1">
              <DialogHeader className="flex-1 pr-0 text-left sm:pr-8">
                <DialogTitle>Get in touch</DialogTitle>
                <DialogDescription className="text-pretty">
                  Tell me a little about what you have in mind. I’ll read it and reply myself.
                </DialogDescription>
              </DialogHeader>
              <DialogClose className="ring-offset-background focus:ring-ring -mr-1 -mt-1 flex size-10 shrink-0 items-center justify-center rounded-md opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden sm:absolute sm:top-4 sm:right-4 sm:mr-0 sm:mt-0 sm:size-8">
                <XIcon className="size-4" />
                <span className="sr-only">Close</span>
              </DialogClose>
            </div>

            <div className="grid gap-3 sm:mt-4 sm:gap-4">
              <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
                <div className="grid gap-1.5">
                  <Label htmlFor="contact-name">
                    Your name <span className="text-primary">*</span>
                  </Label>
                  <Input
                    id="contact-name"
                    name="name"
                    required
                    autoComplete="name"
                    autoCapitalize="words"
                    enterKeyHint="next"
                    value={form.name}
                    onChange={(e) => setField("name", e.target.value)}
                    className={fieldClass}
                  />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="contact-email">
                    Email <span className="text-primary">*</span>
                  </Label>
                  <Input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    inputMode="email"
                    enterKeyHint="next"
                    value={form.email}
                    onChange={(e) => setField("email", e.target.value)}
                    className={fieldClass}
                  />
                </div>
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="contact-org">
                  Organisation <span className="text-muted-foreground font-normal">Optional</span>
                </Label>
                <Input
                  id="contact-org"
                  name="organisation"
                  autoComplete="organization"
                  enterKeyHint="next"
                  value={form.organisation}
                  onChange={(e) => setField("organisation", e.target.value)}
                  className={fieldClass}
                />
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="contact-topic">
                  What is this about? <span className="text-primary">*</span>
                </Label>
                <select
                  id="contact-topic"
                  name="topic"
                  required
                  value={form.topic}
                  onChange={(e) => setField("topic", e.target.value)}
                  className={selectClass}
                >
                  <option value="" disabled>
                    Choose one
                  </option>
                  {TOPICS.map((topic) => (
                    <option key={topic.value} value={topic.value}>
                      {topic.label}
                    </option>
                  ))}
                </select>
              </div>

              {isProject && (
                <fieldset className="rounded-xl border border-border bg-muted/20 px-3 pb-3 pt-1.5 sm:px-4 sm:pb-4 sm:pt-2">
                  <legend className="px-1 text-sm font-medium text-foreground">
                    Project details
                  </legend>

                  <div className="grid items-start gap-3 pt-2 sm:grid-cols-2 sm:gap-4">
                    <div className="grid gap-1.5">
                      <Label
                        htmlFor="contact-launch"
                        className="flex min-h-5 flex-wrap items-center justify-between gap-x-2 gap-y-0.5"
                      >
                        <span>Target launch date</span>
                        <span className="text-muted-foreground text-[11px] font-normal tracking-wide uppercase">
                          Optional
                        </span>
                      </Label>
                      <Input
                        id="contact-launch"
                        name="launchDate"
                        type="date"
                        value={form.launchDate}
                        onChange={(e) => setField("launchDate", e.target.value)}
                        className={fieldClass}
                      />
                    </div>
                    <div className="grid gap-1.5">
                      <Label
                        htmlFor="contact-budget"
                        className="flex min-h-5 flex-wrap items-center justify-between gap-x-2 gap-y-0.5"
                      >
                        <span>Budget range</span>
                        <span className="text-muted-foreground text-[11px] font-normal tracking-wide uppercase">
                          Optional
                        </span>
                      </Label>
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
                    <p className="text-muted-foreground sm:col-span-2 text-xs leading-relaxed">
                      No budget is fine. If it’s meaningful work I’d be proud to help build, I’m happy to
                      contribute.
                    </p>
                    <div className="grid gap-1.5 sm:col-span-2">
                      <Label
                        htmlFor="contact-involved"
                        className="flex min-h-5 flex-wrap items-center justify-between gap-x-2 gap-y-0.5"
                      >
                        <span>Roughly what is involved?</span>
                        <span className="text-muted-foreground text-[11px] font-normal tracking-wide uppercase">
                          Optional
                        </span>
                      </Label>
                      <Textarea
                        id="contact-involved"
                        name="involved"
                        rows={3}
                        value={form.involved}
                        onChange={(e) => setField("involved", e.target.value)}
                        className="min-h-20"
                      />
                    </div>
                  </div>
                </fieldset>
              )}

              <div className="grid gap-1.5">
                <Label htmlFor="contact-message">
                  Message <span className="text-primary">*</span>
                </Label>
                <Textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={4}
                  enterKeyHint="send"
                  value={form.message}
                  onChange={(e) => setField("message", e.target.value)}
                  className="min-h-24 sm:min-h-28"
                  aria-describedby={messageNeedsDetail ? "contact-message-hint" : undefined}
                  aria-invalid={messageNeedsDetail || undefined}
                />
                {messageNeedsDetail && (
                  <p
                    id="contact-message-hint"
                    className="text-destructive text-xs leading-relaxed"
                    role="alert"
                    aria-live="polite"
                  >
                    A little more detail would help me reply usefully.
                  </p>
                )}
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

              <Button
                type="submit"
                disabled={status === "sending"}
                className="mt-1 h-11 w-full sm:h-9 sm:w-auto"
              >
                {status === "sending" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending…
                  </>
                ) : (
                  "Send message"
                )}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
