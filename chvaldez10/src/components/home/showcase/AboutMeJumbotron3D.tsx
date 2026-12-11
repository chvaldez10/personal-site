import { ArrowDown } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { Button, PdfDialogButton, SocialLink } from "@/components/ui/buttons";
import CheckInPreview from "./check-in/CheckInPreview";
import styles from "./check-in/check-in.module.css";
import still from "./check-in/entrance-still.json";

export default function AboutMeJumbotron3D() {
  return (
    <section className={styles.hero} aria-labelledby="about-heading">
      <CheckInPreview still={still}>
        <div className={styles.intro}>
          <h1 id="about-heading">
            I&apos;m Christian<span>.</span>
          </h1>
          <p className={styles.role}>QA analyst at Showpass.</p>
          <p className={styles.description}>
            I tried AI. Now I have more to test.
          </p>
          <Button asChild size="lg" className={styles.primary}>
            <a href="#projects">
              See my projects <ArrowDown aria-hidden="true" />
            </a>
          </Button>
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
        </div>
      </CheckInPreview>
    </section>
  );
}
