import type { Metadata } from "next";
import DashboardError from "@/components/dashboard/DashboardError";

export const metadata: Metadata = {
  title: "Dashboard unavailable",
  robots: { index: false },
};

export default function DashboardUnavailablePage() {
  return <DashboardError standalone />;
}
