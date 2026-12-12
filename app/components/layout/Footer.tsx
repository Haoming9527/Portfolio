import Link from "next/link";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { profiles, navigationItems } from "../../lib/navigation";
import { SITE_NAME } from "../../lib/seo";
import { ContactTrigger } from "../contact/ContactTrigger";
import styles from "../home/About.module.css";

export function Footer() {
  return (
    <footer className={`${styles.footer} site-width mt-12 pt-12 pb-8 md:mt-16 md:pt-16`}>
      <div className="grid gap-8 md:grid-cols-[1fr_1.25fr] md:gap-12">
        <div className={styles.contact}>
          <ContactTrigger className="flex items-center gap-3 text-[clamp(2rem,3.2vw,3.5rem)] leading-none font-[470] tracking-[-0.055em] [&_svg]:size-[0.9em] [&_svg]:text-signal hover:[&_svg]:rotate-12" />
          <div className="mt-5 flex flex-col items-start gap-2 text-muted-foreground">
            <a href={`mailto:${profiles.email}`} className="hover:text-primary">{profiles.email}</a>
            <a href="tel:+6587613426" className="hover:text-primary">+65 8761 3426</a>
          </div>
        </div>
        <nav className="grid grid-cols-2 gap-x-4 md:grid-flow-col md:grid-cols-3 md:grid-rows-3" aria-label="Footer">
          {navigationItems.map(({ name, href }) => {
            const Item = href.includes("#") ? "a" : Link;
            return <Item key={href} className="flex min-h-10 items-center hover:text-primary" href={href}>{name}</Item>;
          })}
          {[["GitHub", profiles.github], ["LinkedIn", profiles.linkedin]].map(([name, href]) => (
            <a key={href} className="flex min-h-10 items-center gap-1 hover:text-primary" href={href} target="_blank" rel="noopener noreferrer">
              {name} <ArrowUpRight size={15} aria-hidden />
            </a>
          ))}
        </nav>
      </div>
      <div className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t pt-6 text-sm text-muted-foreground md:mt-14">
        <span className="mr-auto w-full md:w-auto">© {new Date().getFullYear()} {SITE_NAME}</span>
        <Link className="hover:text-primary" href="/privacy">Privacy</Link>
        <Link className="hover:text-primary" href="/terms">Terms</Link>
        <a className="text-link" href="#top">Back to top <ArrowUp size={16} aria-hidden /></a>
      </div>
    </footer>
  );
}
