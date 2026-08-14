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
  if (link.href.endsWith(href)) return;
  // Bust cache so browsers actually swap the tab icon
  link.href = `${href}?v=${href.includes("dark") ? "d" : "l"}`;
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

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      // Only matter when theme is system; next-themes updates resolvedTheme,
      // but this covers the first paint before hydration.
      const stored = localStorage.getItem("portfolio-theme");
      if (stored && stored !== "system") return;
      upsertIcon(mq.matches ? DARK : LIGHT);
    };
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return null;
}
