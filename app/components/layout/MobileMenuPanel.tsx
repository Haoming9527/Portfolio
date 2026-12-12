"use client";

import { useRef, type ReactElement } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { navigationItems } from "@/app/lib/navigation";
import { ContactTrigger } from "../contact/ContactTrigger";
import styles from "./Navbar.module.css";

export default function MobileMenuPanel({ children, open, setOpen }: {
  children: ReactElement;
  open: boolean;
  setOpen: (value: boolean) => void;
}) {
  const pathname = usePathname();
  const destination = useRef("");
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent side="right" aria-describedby={undefined} className="gap-8 overflow-y-auto p-6 sm:p-8"
        onCloseAutoFocus={(event) => {
          if (!destination.current) return;
          // Restoring focus to the trigger would undo the anchor scroll.
          event.preventDefault();
          const target = document.getElementById(destination.current);
          destination.current = "";
          target?.focus({ preventScroll: true });
          target?.scrollIntoView();
        }}>
        <SheetTitle className="font-mono text-sm font-normal tracking-normal">Navigation</SheetTitle>
        <nav aria-label="Mobile" className={styles.mobileLinks}>
          {[{ name: "Home", href: "/" }, ...navigationItems].map(({ name, href }, index) => (
            <Link key={href} href={href} onClick={() => {
                destination.current = href.split("#")[1] ?? "";
                setOpen(false);
              }}
              style={{ animationDelay: `${90 + 36 * index}ms` }}
              aria-current={pathname === href ? "page" : undefined}
              className="block border-t py-3.5 text-2xl font-medium tracking-tight hover:text-primary aria-[current]:text-primary">
              {name}
            </Link>
          ))}
        </nav>
        <ContactTrigger onClick={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}
