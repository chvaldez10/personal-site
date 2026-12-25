import TutoringInquiryManager from "@/components/dashboard/TutoringInquiryManager";
import DashboardHeading from "@/components/dashboard/DashboardHeading";

export default function TutoringInquiriesPage() {
  return (
    <section className="space-y-6">
      <DashboardHeading section="inquiries" />
      <TutoringInquiryManager />
    </section>
  );
}
