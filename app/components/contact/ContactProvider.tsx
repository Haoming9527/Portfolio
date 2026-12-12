"use client";

import { createContext, lazy, Suspense, useContext, useState, type ReactNode } from "react";

const ContactDialog = lazy(() => import("./ContactDialog").then(mod => ({ default: mod.ContactDialog })));

type ContactContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

const ContactContext = createContext<ContactContextValue | null>(null);

export function ContactProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<boolean | null>(null);
  return (
    <ContactContext.Provider value={{ open: !!open, setOpen }}>
      {children}
      {open !== null && <Suspense fallback={null}><ContactDialog /></Suspense>}
    </ContactContext.Provider>
  );
}

export function useContact() {
  const ctx = useContext(ContactContext);
  if (!ctx) {
    throw new Error("useContact must be used within ContactProvider");
  }
  return ctx;
}
