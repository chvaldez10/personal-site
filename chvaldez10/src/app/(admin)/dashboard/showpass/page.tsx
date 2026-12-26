import DashboardHeading from "@/components/dashboard/DashboardHeading";
import ShowpassDashboard from "@/components/dashboard/showpass/ShowpassDashboard";

export default function ShowpassPage() {
  return (
    <section className="space-y-6">
      <DashboardHeading section="showpass" />
      <ShowpassDashboard />
    </section>
  );
}
