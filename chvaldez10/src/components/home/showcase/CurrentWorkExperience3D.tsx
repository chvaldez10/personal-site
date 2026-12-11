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
        <div className={studio.splitHeading}>
          <div>
            <p className={studio.kicker}>Showpass · Software QA Analyst</p>
            <h2 id="experience-heading" className={studio.sectionTitle}>
              What happens if you scan a ticket twice?
            </h2>
          </div>
          <div className={`${studio.sectionCopy} ${styles.experienceCopy}`}>
            <p>
              At Showpass, I test what happens when people buy tickets and use
              them to get in.
            </p>
            <p>
              Pick a show, print a sample ticket, and scan it twice to find out.
            </p>
          </div>
        </div>
        <BoxOfficeExperience />
      </div>
    </section>
  );
}
