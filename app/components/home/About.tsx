import type { Technology as Tool } from "../../lib/interface";
import Link from "next/link";
import { ArrowRight, Github, Linkedin } from "lucide-react";
import small from "../../../build/portrait-320.webp";
import medium from "../../../build/portrait-544.webp";
import large from "../../../build/portrait-816.webp";
import full from "../../../build/portrait-1088.webp";
import { profiles } from "../../lib/navigation";
import { SITE_NAME } from "../../lib/seo";
import { Technology } from "./Technology";
import { OpenTerminal } from "../cli/OpenTerminal";
import styles from "./About.module.css";

const portraitSources = [small, medium, large, full]
  .map(image => `${image.src} ${image.width}w`).join(", ");

function Portrait() {
  return (
    <div className={styles.portrait}>
      <svg className={styles.frames} viewBox="-260 -260 520 520" aria-hidden>
        <defs>
          <linearGradient id="fold-edge" x1="0" y1="0" x2="1" y2="0.82">
            <stop stopColor="#eeeeff" />
            <stop offset=".35" stopColor="#8fa9ff" />
            <stop offset=".65" stopColor="#ded5ff" />
            <stop offset="1" stopColor="#9381ff" />
          </linearGradient>
        </defs>
        {Array.from({ length: 18 }, (_, i) => (
          <rect key={i} x="-180" y="-180" width="360" height="360"
            transform={`rotate(${i * 2.5})`} fill="none" stroke="url(#fold-edge)" strokeWidth="1.5" />
        ))}
      </svg>
      <div className={styles.photo}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={medium.src} srcSet={portraitSources} alt={SITE_NAME}
          sizes="(max-width: 800px) min(58vw, 396px), min(33vw, 488px)"
          width={medium.width} height={medium.height}
          loading="lazy" fetchPriority="low" decoding="async" />
      </div>
    </div>
  );
}

export function About({ tools }: { tools: Tool[] }) {
  return (
    <section id="about" tabIndex={-1} className={styles.about} aria-labelledby="about-heading">
      <div className={styles.poster}>
        <h2 id="about-heading" className={styles.heading}>
          <span>About</span>{" "}<span>me</span>
        </h2>
        <Portrait />
        <div className={styles.bio}>
          <p>
            I’m Haoming, an AI engineer based in Singapore. I build ai agents, harness and applications.
          </p>
          <p>
            I’m interested in artificial intelligence, software engineering
             and building systems that solve real-world problems.
          </p>
          <div className={styles.links}>
            <div>
              <OpenTerminal />
              <Link className="text-link" href="/experience">Experience <ArrowRight size={17} aria-hidden /></Link>
            </div>
            <div>
              <a className="text-link" href={profiles.github} target="_blank" rel="noopener noreferrer">
                <Github size={18} aria-hidden /> GitHub
              </a>
              <a className="text-link" href={profiles.linkedin} target="_blank" rel="noopener noreferrer">
                <Linkedin size={18} aria-hidden /> LinkedIn
              </a>
            </div>
          </div>
          <Technology tools={tools} />
        </div>
      </div>
    </section>
  );
}
