"use client";

import DashboardError from "@/components/dashboard/DashboardError";

export default function AdminError({ retry }: { retry: () => void }) {
  return <DashboardError retry={retry} standalone />;
}
