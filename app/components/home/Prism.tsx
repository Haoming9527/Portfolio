import type { ReactNode } from "react";
import { ArrowDown } from "lucide-react";
import { SITE_NAME, SITE_ROLE } from "../../lib/seo";
import { LocalTime } from "./LocalTime";
import styles from "./Intro.module.css";

// Turbopack reports 100w for every imported AVIF. Use the encoded widths.
const irisUrl = (width: number) => `/iris-${width}.avif?v=${process.env.NEXT_PUBLIC_IRIS_REVISION}`;
const irisSources = [320, 400, 480, 536, 640].map(width => `${irisUrl(width)} ${width}w`).join(", ");

export function Prism({ children }: { children: ReactNode }) {
  return (
    <div className={styles.chapter}>
      <section className={styles.hero} data-prism="" aria-label="Introduction">
        {/* Use vh for resource selection. Phone preload scanners may resolve
            svh differently before layout and download two adjacent sizes. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={styles.still} alt="" aria-hidden width="640" height="640"
          src={irisUrl(640)} srcSet={irisSources}
          sizes="(max-width: 760px) and (orientation: portrait) min(94vw, 43vh), min(47vw, 73vh)"
          fetchPriority="high" loading="eager" />
        <div className={styles.track} aria-hidden>
          <div>{Array(4).fill(SITE_NAME).join(" · ")}</div>
          <div>{Array(4).fill(SITE_ROLE).join(" · ")}</div>
        </div>
        <div className={styles.sculpture} data-prism-surface="" aria-hidden />
        {children}
        <button type="button" className={styles.remix} data-prism-remix="" aria-label="Remix sculpture" />
        <div className={styles.edge}>
          <LocalTime />
          <a className={styles.scroll} href="#about" aria-label="Scroll to about me">
            <ArrowDown size={21} strokeWidth={1.5} aria-hidden />
          </a>
        </div>
      </section>
    </div>
  );
}
