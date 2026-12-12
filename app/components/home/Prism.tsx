import type { ReactNode } from "react";
import { ArrowDown, Pause, Play, Shuffle } from "lucide-react";
import { SITE_NAME, SITE_ROLE } from "../../lib/seo";
import { LocalTime } from "./LocalTime";
import styles from "./Intro.module.css";

export function Prism({ children }: { children: ReactNode }) {
  return (
    <div className={styles.chapter}>
      <section className={styles.hero} data-prism="" aria-label="Introduction">
        {/* Pre-encoded transparent frames keep the first paint independent of WebGL. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.still} alt="" aria-hidden width="640" height="640"
          src="/iris-640.avif" srcSet="/iris-400.avif 400w, /iris-640.avif 640w"
          sizes="(max-width: 760px) and (orientation: portrait) min(90vw, 42svh), min(47vw, 73svh)"
          fetchPriority="high" loading="eager" />
        <div className={styles.track} aria-hidden>
          <div>{Array(4).fill(SITE_NAME).join(" · ")}</div>
          <div>{Array(4).fill(SITE_ROLE).join(" · ")}</div>
        </div>
        <div className={styles.sculpture} data-prism-surface="" aria-hidden />
        {children}
        <div className={styles.edge}>
          <LocalTime />
          <a className={styles.scroll} href="#about" aria-label="Scroll to about me">
            <ArrowDown size={21} strokeWidth={1.5} aria-hidden />
          </a>
          <div className={styles.player}>
            <button type="button" data-prism-remix="" aria-label="Remix animation" title="Remix animation">
              <Shuffle size={18} strokeWidth={1.75} aria-hidden /> <span>Remix</span>
            </button>
            <button type="button" data-prism-toggle="" aria-label="Pause animation" title="Pause animation">
              <Pause className={styles.pause} size={17} fill="currentColor" aria-hidden />
              <Play className={styles.play} size={17} fill="currentColor" aria-hidden />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
