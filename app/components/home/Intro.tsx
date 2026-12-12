import { Asterisk } from "lucide-react";
import { SITE_NAME, SITE_ROLE } from "../../lib/seo";
import { ContactTrigger } from "../contact/ContactTrigger";
import { HackerName } from "./HackerName";
import { Prism } from "./Prism";
import styles from "./Intro.module.css";

export function Intro() {
  return (
    <Prism>
      <div className={styles.copy} data-prism-copy="">
        <p><Asterisk aria-hidden strokeWidth={2.5} /> {SITE_ROLE}</p>
        <HackerName name={SITE_NAME} />
        <ContactTrigger className={styles.contact} />
      </div>
    </Prism>
  );
}
