import ProjectManager from "@/components/dashboard/projects/ProjectManager";
import DashboardHeading from "@/components/dashboard/DashboardHeading";

export default function ProjectsPage() {
  return (
    <section className="space-y-6">
      <DashboardHeading section="projects" />
      <ProjectManager />
    </section>
  );
}
