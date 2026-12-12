import { useLayoutEffect } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Chat } from "../app/components/chat/Chat";
import { ContactProvider, useContact } from "../app/components/contact/ContactProvider";
import { CliProvider, useCli } from "../app/components/cli/CliContext";
import { LazyCli } from "../app/components/cli/LazyCli";

export type Panel = "terminal" | "contact" | "chat";

function Launch({ panel }: { panel: Panel }) {
  const { setOpen } = useContact();
  const { openCli } = useCli();
  useLayoutEffect(() => {
    if (panel === "contact") setOpen(true);
    if (panel === "terminal") openCli();
  }, [panel, setOpen, openCli]);
  return null;
}

let portals: Root | undefined;
let sequence = 0;

// Only the requested controls need a React root. The page stays native so
// opening a dialog never replaces the page, its scroll position or the canvas.
export function open(panel: Panel) {
  if (panel === "chat") {
    const host = document.querySelector("[data-chat-root]");
    if (host) createRoot(host).render(<Chat initiallyOpen />);
    return;
  }
  portals ??= createRoot(document.getElementById("panel-root")!);
  portals.render(
    <ContactProvider>
      <CliProvider>
        <Launch panel={panel} key={++sequence} />
        <LazyCli />
      </CliProvider>
    </ContactProvider>
  );
}
