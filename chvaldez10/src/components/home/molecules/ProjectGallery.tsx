import Link from "next/link";
import { ChevronsRight } from "lucide-react";
import ProjectImage from "@/components/ui/ProjectImage";
import type { ProjectData } from "@/types/Profile";
import { publicWebUrl } from "@/lib/links";
import styles from "../studio.module.css";

export default function ProjectGallery({
  projects,
}: {
  projects: ProjectData[];
}) {
  return (
    <ul className={styles.projectGallery}>
      {projects.map((project, index) => {
        const href = publicWebUrl(project.projectGithub);
        return (
          <li key={`${project.projectName}-${index}`}>
            <article className={styles.project}>
              <div className={styles.projectImage}>
                <ProjectImage
                  src={project.projectImage}
                  sizes="(max-width: 543px) 90vw, (max-width: 860px) and (orientation: portrait) 90vw, (max-width: 112rem) 54vw, 61rem"
                  quality={85}
                />
              </div>
              <div className={styles.projectCopy}>
                <h3>{project.projectName}</h3>
                <p>{project.projectDescription}</p>
                {href && (
                  <Link
                    href={href}
                    className={styles.textLink}
                    aria-label={`View ${project.projectName} on GitHub`}
                  >
                    View on GitHub{" "}
                    <ChevronsRight size={16} aria-hidden="true" />
                  </Link>
                )}
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}
