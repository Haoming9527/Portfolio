"use client";

import { lazy, Suspense } from "react";
import { useCli } from "./CliContext";

const CliTerminal = lazy(() => import("./CliTerminal").then(mod => ({ default: mod.CliTerminal })));

export function LazyCli() {
  const { isOpen, isMinimized } = useCli();

  if (!isOpen && !isMinimized) {
    return null;
  }

  return <Suspense fallback={null}><CliTerminal /></Suspense>;
}
