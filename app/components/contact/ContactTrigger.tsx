"use client";

import { ArrowUpRight } from "lucide-react";
import { useContact } from "./ContactProvider";

export function ContactTrigger({
  className = "ink-button",
  label = "Get in touch",
  onClick,
}: {
  className?: string;
  label?: string;
  onClick?: () => void;
}) {
  const { setOpen } = useContact();
  return (
    <button
      type="button"
      data-panel="contact"
      className={className}
      aria-haspopup="dialog"
      onClick={() => {
        onClick?.();
        setOpen(true);
      }}
    >
      {label}
      <ArrowUpRight aria-hidden size={18} strokeWidth={2} />
    </button>
  );
}
