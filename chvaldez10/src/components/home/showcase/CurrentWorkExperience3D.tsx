import { Suspense } from "react";
import DelayedLoadingMessage from "@/components/ui/DelayedLoadingMessage";
import { loadListings } from "./events/CalgaryEvents";
import BoxOfficeExperience from "./BoxOfficeExperience";
import styles from "./showcase.module.css";
import studio from "../studio.module.css";

export default function CurrentWorkExperience3D() {
  return (
    <section
      id="current-work-experience"
      aria-labelledby="experience-heading"
      tabIndex={-1}
      className={`${studio.section} ${styles.experience}`}
    >
      <div className={studio.inner}>
        <div className={styles.experienceHeading}>
          <div>
            <p className={studio.kicker}>Showpass · Software QA Analyst</p>
            <h2 id="experience-heading" className={studio.sectionTitle}>
              Things to do this week in Calgary
            </h2>
          </div>
          <div className={`${studio.sectionCopy} ${styles.experienceCopy}`}>
            <p>
              At Showpass, I test everything from buying a ticket to scanning it
              at the door.
            </p>
          </div>
        </div>
        <Suspense
          fallback={
            <DelayedLoadingMessage>Loading Calgary events…</DelayedLoadingMessage>
          }
        >
          <BoxOfficeExperience listings={loadListings()} />
        </Suspense>
      </div>
    </section>
  );
}
