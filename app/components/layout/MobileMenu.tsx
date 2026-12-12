"use client";

import { lazy, Suspense, useState } from "react";
import { Menu } from "lucide-react";
import styles from "./Navbar.module.css";

const MobileMenuPanel = lazy(() => import("./MobileMenuPanel"));

export function MobileMenu() {
  const [open, setOpen] = useState<boolean | null>(null);
  const trigger = (
    <button
      type="button"
      className={`${styles.mobile} ${styles.icon}`}
      aria-label="Open menu"
      aria-haspopup="dialog"
      aria-expanded={!!open}
      onClick={open === null ? () => setOpen(true) : undefined}
    >
      <Menu size={23} aria-hidden />
    </button>
  );

  if (open === null) return trigger;
  return (
    <Suspense fallback={trigger}>
      <MobileMenuPanel open={open} setOpen={setOpen}>{trigger}</MobileMenuPanel>
    </Suspense>
  );
}
