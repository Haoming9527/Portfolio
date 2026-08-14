"use client";

import dynamic from "next/dynamic";
import { useCli } from "./CliContext";

const CliTerminal = dynamic(
  () => import("./CliTerminal").then((mod) => mod.CliTerminal),
  { ssr: false }
);

export function LazyCli() {
  const { isOpen, isMinimized } = useCli();

  if (!isOpen && !isMinimized) {
    return null;
  }

  return <CliTerminal />;
}
