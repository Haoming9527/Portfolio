import { initPrism } from "../app/components/home/initPrism";
import { initNavigation } from "../app/components/layout/initNavigation";
import type { Panel } from "./panels";

initNavigation(document);
initPrism(document);

function stylesheet(name: string) {
  return new Promise<void>((resolve, reject) => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "/home-assets/" + name;
    link.onload = () => resolve();
    link.onerror = () => { link.remove(); reject(new Error("Unable to load " + name)); };
    document.head.append(link);
  });
}

function loadPanels() {
  // Resolve from the site root whether this entry runs inline or from a file.
  const url = "/home-assets/panels.js";
  return Promise.all([
    import(url) as Promise<typeof import("./panels")>,
    stylesheet("utilities.css"),
    stylesheet("panels.css"),
  ]);
}

let modules: ReturnType<typeof loadPanels> | undefined;
let request = 0;
const notice = document.getElementById("panel-status");

async function show(panel: Panel, trigger: HTMLElement) {
  const current = ++request;
  trigger.setAttribute("aria-busy", "true");
  if (notice) notice.textContent = "Opening " + panel;
  try {
    const [panels] = await (modules ??= loadPanels());
    if (request !== current) return;
    if (notice) notice.textContent = "";
    panels.open(panel);
  } catch {
    modules = undefined;
    if (notice) notice.textContent = "Unable to open " + panel + ". Check your connection and try again.";
  } finally {
    trigger.removeAttribute("aria-busy");
  }
}

document.addEventListener("click", event => {
  const button = (event.target as Element).closest<HTMLElement>("[data-panel]");
  if (button) void show(button.dataset.panel as Panel, button);
});
document.addEventListener("dblclick", event => {
  const name = (event.target as Element).closest<HTMLElement>("[data-cli-name]");
  if (name) void show("terminal", name);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    request++;
    if (notice) notice.textContent = "";
  }
});
