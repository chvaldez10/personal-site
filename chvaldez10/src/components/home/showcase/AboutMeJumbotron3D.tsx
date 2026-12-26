import { FaGithub } from "react-icons/fa";
import { Button, PdfDialogButton, SocialLink } from "@/components/ui/buttons";
import hero from "@/components/ui/scene-hero.module.css";
import CheckInPreview from "./check-in/CheckInPreview";
import styles from "./check-in/check-in.module.css";

export default function AboutMeJumbotron3D() {
  return (
    <section
      className={`${hero.frame} ${styles.hero}`}
      aria-labelledby="about-heading"
    >
      <CheckInPreview
        intro={
          <>
            <h1 id="about-heading" className={hero.title}>
              I&apos;m Christian<span>.</span>
            </h1>
            <p className={styles.role}>QA analyst at Showpass.</p>
            <p className={styles.description}>
              I tried AI. Now I have more to test.
            </p>
          </>
        }
        actions={
          <div className={styles.actions}>
            <Button asChild variant="link">
              <a href="mailto:christianvaldez021@gmail.com">Say hello</a>
            </Button>
            <SocialLink
              icon={<FaGithub aria-hidden="true" />}
              href="https://github.com/chvaldez10"
              variant="link"
              aria-label="GitHub"
              style={{ textDecoration: "underline" }}
            >
              GitHub
            </SocialLink>
            <PdfDialogButton
              variant="link"
              pdfUrl="/api/resume"
              downloadUrl="/api/resume?download=1"
              label="Resume"
            >
              Résumé
            </PdfDialogButton>
          </div>
        }
      />
    </section>
  );
}
