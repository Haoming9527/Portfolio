"use client";

import { SquareTerminal } from "lucide-react";
import { useCli } from "./CliContext";

export function OpenTerminal() {
  const { openCli } = useCli();
  return (
    <button type="button" className="text-link" data-panel="terminal" onClick={openCli}>
      <SquareTerminal size={18} aria-hidden /> Open terminal
    </button>
  );
}
