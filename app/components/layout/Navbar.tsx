"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, SquareTerminal, X } from "lucide-react";
import { mainLinks, moreLinks, navigationItems, profiles } from "@/app/lib/navigation";
import { ContactTrigger } from "../contact/ContactTrigger";
import { MobileMenu } from "./MobileMenu";
import { Monogram } from "./Monogram";
import { Chat } from "../chat/Chat";
import { ThemeToggle } from "./ThemeToggle";
import { useCli } from "../cli/CliContext";
import { initMoreMenu } from "./initNavigation";
import styles from "./Navbar.module.css";

export function Navbar({ staticHome = false }: { staticHome?: boolean }) {
  return staticHome ? <Navigation pathname="/" /> : <AppNavigation />;
}

function AppNavigation() {
  const pathname = usePathname();
  const { openCli } = useCli();
  return <Navigation pathname={pathname} openCli={openCli} />;
}

function Navigation({ pathname, openCli }: { pathname: string | null; openCli?: () => void }) {
  const staticHome = !openCli;
  const atHome = pathname === "/";
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (!staticHome && menu.current) return initMoreMenu(menu.current);
  }, [staticHome]);

  function link({ name, href }: { name: string; href: string }) {
    if (atHome && href.startsWith("/#")) {
      return <a key={href} href={href.slice(1)}>{name}</a>;
    }
    if (staticHome || href.startsWith("/#")) {
      return <a key={href} href={href}>{name}</a>;
    }
    return (
      <Link href={href} key={href} prefetch={false} aria-current={pathname === href ? "page" : undefined}>
        {name}
      </Link>
    );
  }

  return (
    <header className={styles.header} data-overlay={atHome || undefined}>
      <nav className={styles.nav} aria-label="Main">
        <a className={styles.mark} href={staticHome ? "#top" : "/"} aria-label="Shen Haoming home"><Monogram /></a>
        <div className={styles.links}>
          {mainLinks.map(link)}
          <details className={styles.more} ref={menu} data-more="">
            <summary className={moreLinks.some(({ href }) => pathname === href) ? styles.current : undefined}>
              More <ChevronDown size={15} aria-hidden />
            </summary>
            <div className={styles.dropdown}>{moreLinks.map(link)}</div>
          </details>
        </div>
        <div className={styles.actions}>
          <button type="button" className={styles.icon} data-panel="terminal" onClick={openCli} aria-label="Open terminal" title="Open terminal">
            <SquareTerminal size={20} strokeWidth={1.65} aria-hidden />
          </button>
          <ThemeToggle />
          {staticHome ? <span style={{ display: "contents" }} data-chat-root=""><Chat /></span> : <Chat />}
          {!atHome && <ContactTrigger />}
          {staticHome ? (
            <button
              type="button"
              className={`${styles.mobile} ${styles.icon}`}
              aria-label="Open menu"
              aria-controls="mobile-navigation"
              aria-haspopup="dialog"
              aria-expanded="false"
              data-open-menu=""
            >
              <Menu size={23} aria-hidden />
            </button>
          ) : <MobileMenu />}
        </div>
        <noscript>
          <details className={styles.fallback}>
            <summary>Menu <ChevronDown size={15} aria-hidden /></summary>
            <div className={styles.dropdown}>
              {[...mainLinks, ...moreLinks].map(({ name, href }) => (
                <a key={href} href={href}>{name}</a>
              ))}
              <a href={`mailto:${profiles.email}`}>Get in touch</a>
            </div>
          </details>
        </noscript>
      </nav>
      {staticHome && <HomeMenu />}
    </header>
  );
}

function HomeMenu() {
  return (
    <dialog id="mobile-navigation" aria-labelledby="mobile-title" className={styles.drawer}>
      <div className={styles.sheet}>
        <div className="flex items-center justify-between">
          <h2 id="mobile-title" className="font-mono text-sm font-normal tracking-normal">Navigation</h2>
          <button type="button" className={styles.icon} data-close-menu="" aria-label="Close menu">
            <X size={19} aria-hidden />
          </button>
        </div>
        <nav aria-label="Mobile" className={styles.mobileLinks}>
          {[{ name: "Home", href: "/#top" }, ...navigationItems].map(({ name, href }, index) => (
            <a
              key={href}
              href={href.startsWith("/#") ? href.slice(1) : href}
              style={{ animationDelay: `${90 + 36 * index}ms` }}
              aria-current={href === "/#top" ? "page" : undefined}
              className="block border-t py-3.5 text-2xl font-medium tracking-tight hover:text-primary aria-[current]:text-primary"
            >
              {name}
            </a>
          ))}
        </nav>
        <ContactTrigger />
      </div>
    </dialog>
  );
}
