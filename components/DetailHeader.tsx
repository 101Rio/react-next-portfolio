import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./DetailHeader.module.css";

type DetailHeaderProps = {
  backHref: string;
  backLabel: string;
  className: string;
  children: ReactNode;
};

export function DetailHeader({
  backHref,
  backLabel,
  className,
  children,
}: DetailHeaderProps) {
  return (
    <header className={`${styles.header} ${className}`}>
      <div className={styles.backRow}>
        <Link className={styles.backLink} href={backHref} lang="en">
          <span className={styles.backArrow} aria-hidden="true">←</span>
          <span className="navUnderline">{backLabel}</span>
        </Link>
      </div>
      {children}
    </header>
  );
}
