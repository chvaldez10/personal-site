import DashboardHeading from "@/components/dashboard/DashboardHeading";
import ResumePublisher from "@/components/dashboard/ResumePublisher";

export default function ResumePage() {
  return (
    <section className="space-y-6">
      <DashboardHeading section="resume" />
      <ResumePublisher />
    </section>
  );
}
