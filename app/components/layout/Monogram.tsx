import styles from "./Navbar.module.css";

// The two paths follow the original logo with its transparent margins trimmed.
export function Monogram() {
  return (
    <svg viewBox="0 0 476 476" width="100%" height="100%" aria-hidden>
      <defs>
        <linearGradient id="brand-ink" x1="0" y1="0" x2="1" y2="0.25">
          <stop stopColor="#855df4" />
          <stop offset="0.68" stopColor="#407ffc" />
          <stop offset="1" stopColor="#885cfa" />
        </linearGradient>
      </defs>
      <path className={styles.stem} d="M0 0H62V206H171V0H238V138L406 235V306L238 209V271L406 367V438L238 342V476H171V270H62V476H0Z" fill="currentColor" />
      <path className={styles.fold} d="M238 0L476 132V476H406V165L238 73Z" fill="url(#brand-ink)" />
    </svg>
  );
}

