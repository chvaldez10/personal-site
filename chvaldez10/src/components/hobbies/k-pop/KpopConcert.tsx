import type { ReactNode } from "react";
import styles from "./kpop-concert.module.css";

export default function KpopConcert({
  stage,
  children,
}: {
  stage: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={styles.page}>
      {stage}
      <section
        id="songs"
        aria-labelledby="songs-heading"
        tabIndex={-1}
        className={styles.setlist}
      >
        {children}
      </section>
    </div>
  );
}
