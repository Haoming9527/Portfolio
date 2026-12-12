"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "./ThemeProvider";
import styles from "./Navbar.module.css";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      data-theme-toggle=""
      className={styles.icon}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      title="Toggle color theme"
    >
      <span className="dark:hidden"><span className="sr-only">Switch to dark mode</span>
        <Moon size={21} strokeWidth={1.8} aria-hidden />
      </span>
      <span className="hidden dark:block"><span className="sr-only">Switch to light mode</span>
        <Sun size={21} strokeWidth={1.8} aria-hidden />
      </span>
    </button>
  );
}
