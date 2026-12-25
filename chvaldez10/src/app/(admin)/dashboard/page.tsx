import DashboardHeading from "@/components/dashboard/DashboardHeading";
import DashboardOverview from "@/components/dashboard/DashboardOverview";

export default function DashboardPage() {
  return (
    <section className="space-y-8">
      <DashboardHeading section="overview" />
      <DashboardOverview />
    </section>
  );
}
