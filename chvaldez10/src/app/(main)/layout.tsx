import { PublicNavigation } from "@/components/layout/PublicNavigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PublicNavigation>
      <Navbar />
      <main data-public tabIndex={-1}>{children}</main>
      <Footer />
    </PublicNavigation>
  );
}
