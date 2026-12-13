export function initMoreMenu(menu: HTMLDetailsElement) {
  const root = menu.ownerDocument;
  const controller = new AbortController();
  const { signal } = controller;

  function outside(event: Event) {
    if (menu.open && !menu.contains(event.target as Node)) menu.open = false;
  }
  root.addEventListener("pointerdown", outside, { signal });
  root.addEventListener("focusin", outside, { signal });
  root.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !menu.open) return;
    menu.open = false;
    menu.querySelector("summary")?.focus();
  }, { signal });
  menu.addEventListener("click", event => {
    if ((event.target as Element).closest("a")) menu.open = false;
  }, { signal });

  return () => controller.abort();
}

export function initNavigation(root: Document): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  const more = root.querySelector<HTMLDetailsElement>("[data-more]");
  const stopMore = more && initMoreMenu(more);
  const trigger = root.querySelector<HTMLButtonElement>("[data-open-menu]");
  const drawer = root.querySelector<HTMLDialogElement>("#mobile-navigation");
  let previousOverflow: string | undefined;

  function unlock() {
    if (previousOverflow === undefined) return;
    root.body.style.overflow = previousOverflow;
    previousOverflow = undefined;
    trigger?.setAttribute("aria-expanded", "false");
  }

  function dismiss() {
    if (drawer?.open) drawer.close();
    // Release the lock before another dialog opens or a fragment link scrolls.
    unlock();
  }

  if (trigger && drawer) {
    trigger.addEventListener("click", () => {
      if (drawer.open) return;
      // Native dialogs restore the last focused element, even after Escape.
      trigger.focus({ preventScroll: true });
      drawer.showModal();
      drawer.scrollTop = 0;
      previousOverflow = root.body.style.overflow;
      root.body.style.overflow = "hidden";
      trigger.setAttribute("aria-expanded", "true");
    }, { signal });
    drawer.addEventListener("click", event => {
      const target = event.target as Element;
      if (target === drawer || target.closest("[data-close-menu], [data-panel], a")) {
        dismiss();
        // Let the browser record the fragment in history and scroll normally.
        if (target.closest('a[href="#about"]')) {
          root.getElementById("about")?.focus({ preventScroll: true });
        }
      }
    }, { signal });
    drawer.addEventListener("close", () => {
      if (!drawer.open) unlock();
    }, { signal });
    root.defaultView?.matchMedia("(min-width: 59.01rem)").addEventListener("change", event => {
      if (event.matches) dismiss();
    }, { signal });
  }

  const html = root.documentElement;
  function syncIcon() {
    let icon = root.head.querySelector<HTMLLinkElement>("link[data-theme-favicon]");
    if (!icon) {
      icon = root.createElement("link");
      icon.dataset.themeFavicon = "true";
      icon.rel = "icon";
      icon.type = "image/x-icon";
      root.head.appendChild(icon);
    }
    const href = html.classList.contains("dark") ? "/favicon-dark.ico" : "/favicon-light.ico";
    if (icon.getAttribute("href") !== href) icon.href = href;
  }

  syncIcon();
  root.querySelector("[data-theme-toggle]")?.addEventListener("click", () => {
    const theme = html.classList.contains("dark") ? "light" : "dark";
    html.classList.toggle("dark", theme === "dark");
    html.classList.toggle("light", theme === "light");
    html.style.colorScheme = theme;
    syncIcon();
    try {
      root.defaultView?.localStorage.setItem("portfolio-theme", theme);
    } catch {
      // Keep the selected theme until navigation if storage is blocked.
    }
  }, { signal });

  return () => {
    dismiss();
    controller.abort();
    stopMore?.();
  };
}
