"use client";

import { useTheme } from "next-themes";
import { useEffect } from "react";

const LIGHT = "/favicon-light.ico";
const DARK = "/favicon-dark.ico";

function upsertIcon(href: string) {
  const head = document.head;
  let link = head.querySelector<HTMLLinkElement>("link[rel='icon'][data-theme-favicon]");
  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    link.setAttribute("data-theme-favicon", "true");
    head.appendChild(link);
  }
  if (link.getAttribute("href") === href) return;
  link.href = href;
  link.type = "image/x-icon";
}

/**
 * Keeps the favicon in sync with the resolved site theme
 * (light / dark / system → OS preference).
 */
export function FaviconTheme() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    if (!resolvedTheme) return;
    upsertIcon(resolvedTheme === "dark" ? DARK : LIGHT);
  }, [resolvedTheme]);

  return null;
}
