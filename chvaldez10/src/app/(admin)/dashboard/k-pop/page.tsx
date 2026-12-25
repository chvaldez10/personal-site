import KpopManager from "@/components/dashboard/KpopManager";
import DashboardHeading from "@/components/dashboard/DashboardHeading";

export default function KpopDashboardPage() {
  return (
    <section className="space-y-6">
      <DashboardHeading section="music" />
      <KpopManager />
    </section>
  );
}
