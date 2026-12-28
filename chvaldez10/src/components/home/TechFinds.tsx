import { Suspense } from "react";
import { fetchBrandLogos } from "@/lib/data/brandLogos";
import DelayedLoadingMessage from "@/components/ui/DelayedLoadingMessage";
import ToolDrawer from "./ToolDrawer";
import styles from "./studio.module.css";

async function ToolResults() {
  const logos = await fetchBrandLogos();
  return logos?.length ? (
    <ToolDrawer logos={logos} />
  ) : (
    <p className={styles.empty}>
      {logos
        ? "I haven't added any tools here yet."
        : "My tools are temporarily unavailable. Please try again later."}
    </p>
  );
}

export default function TechFinds() {
  return (
    <section
      id="tech-finds"
      aria-labelledby="tools-heading"
      tabIndex={-1}
      className={`${styles.section} ${styles.toolSection}`}
    >
      <div className={styles.inner}>
        <div className={styles.splitHeading}>
          <h2 id="tools-heading" className={styles.sectionTitle}>
            Tools I keep coming back to
          </h2>
          <p className={styles.sectionCopy}>
            What I open to build something, try an idea with AI, or figure out
            what broke.
          </p>
        </div>
        <Suspense
          fallback={
            <DelayedLoadingMessage className={`block ${styles.empty}`}>
              Loading tools…
            </DelayedLoadingMessage>
          }
        >
          <ToolResults />
        </Suspense>
      </div>
    </section>
  );
}
