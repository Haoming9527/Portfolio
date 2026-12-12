import { Globe2 } from "lucide-react";
import styles from "./Intro.module.css";

export function LocalTime() {
  return (
    <div className={styles.time}>
      <Globe2 size={18} strokeWidth={1.6} aria-hidden />
      <span>Singapore</span>
      <span data-prism-clock="" />
    </div>
  );
}
