"use client";

import { cn } from "@/lib/utils";
import { useContact } from "./ContactProvider";

type ContactTriggerProps = {
  label?: string;
  className?: string;
  showIcon?: boolean;
  fullWidth?: boolean;
  variant?: "default" | "sweep";
  onClick?: () => void;
};

export function ContactTrigger({
  label = "Contact",
  className,
  showIcon = true,
  fullWidth = false,
  variant = "default",
  onClick,
}: ContactTriggerProps) {
  const { setOpen } = useContact();
  const isSweep = variant === "sweep";

  return (
    <button
      type="button"
      onClick={() => {
        onClick?.();
        setOpen(true);
      }}
      className={cn(
        "contact-trigger",
        isSweep && "contact-trigger--sweep group",
        fullWidth && "w-full",
        className
      )}
    >
      {isSweep && (
        <>
          <span className="contact-trigger-base" aria-hidden="true" />
          <span className="contact-trigger-sweep" aria-hidden="true" />
        </>
      )}
      <span className={cn(isSweep && "contact-trigger-label", "inline-flex items-center justify-center gap-2")}>
        {showIcon && (
          <svg
            className="contact-trigger-icon h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
        )}
        {label}
      </span>
    </button>
  );
}
