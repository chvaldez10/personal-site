import Hobbies from "@/components/home/Hobbies";
import Projects from "@/components/home/Projects";
import ResumeHighlights from "@/components/home/ResumeHighlights";
import TechFinds from "@/components/home/TechFinds";
import AboutMeJumbotron3D from "@/components/home/showcase/AboutMeJumbotron3D";
import CurrentWorkExperience3D from "@/components/home/showcase/CurrentWorkExperience3D";
import styles from "@/components/home/studio.module.css";

export default function Home() {
  return (
    <div className={styles.home}>
      <AboutMeJumbotron3D />
      <TechFinds />
      <CurrentWorkExperience3D />
      <ResumeHighlights />
      <Projects />
      <Hobbies />
    </div>
  );
}
