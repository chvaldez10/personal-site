import Image from "next/image";
import Link from "next/link";
import { ChevronsRight } from "lucide-react";
import { hobbies } from "@/constants/hobbies";
import styles from "./studio.module.css";

export default function Hobbies() {
  return (
    <section
      id="hobbies"
      aria-labelledby="hobbies-heading"
      className={`${styles.section} ${styles.hobbySection}`}
    >
      <div className={styles.inner}>
        <div className={styles.splitHeading}>
          <h2 id="hobbies-heading" className={styles.sectionTitle}>
            Outside of work
          </h2>
          <p className={styles.sectionCopy}>
            MMA and K-pop. Pretty different playlists.
          </p>
        </div>
        <div className={styles.hobbyDoors}>
          {hobbies.map(({ description, href, imageSrc, title }) => (
            <Link
              key={href}
              href={href}
              prefetch={false}
              className={styles.hobbyDoor}
              aria-label={`View ${title}`}
            >
              <Image
                src={imageSrc}
                alt=""
                fill
                sizes="(max-width: 543px) 90vw, (max-width: 860px) and (orientation: portrait) 90vw, (max-width: 112rem) 44vw, 49rem"
                quality={85}
              />
              <div className={styles.hobbyCopy}>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
              <span className={styles.hobbyArrow}>
                <ChevronsRight aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
