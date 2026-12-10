import BoxOfficeExperience from "./BoxOfficeExperience";
import styles from "./showcase.module.css";
import studio from "../studio.module.css";

export default function CurrentWorkExperience3D() {
  return (
    <section
      id="current-work-experience"
      aria-labelledby="experience-heading"
      className={`${studio.section} ${styles.experience}`}
    >
      <div className={`${studio.inner} ${styles.experienceLayout}`}>
        <div className={styles.story}>
          <p className={styles.eyebrow}>Showpass · Software QA Analyst</p>
          <h2 id="experience-heading">What happens if you scan a ticket twice?</h2>
          <p className={styles.description}>
            At Showpass, I test what happens when people buy tickets and use
            them to get in.
          </p>
          <p className={styles.description}>
            Pick a show, print a sample ticket, and scan it twice to find out.
          </p>
        </div>
        <BoxOfficeExperience />
      </div>
    </section>
  );
}
