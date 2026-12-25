import LogoManager from "@/components/dashboard/tech-finds/LogoManager";
import DashboardHeading from "@/components/dashboard/DashboardHeading";

export default function TechFindsPage() {
  return (
    <section className="space-y-6">
      <DashboardHeading section="brands" />
      <LogoManager />
    </section>
  );
}
