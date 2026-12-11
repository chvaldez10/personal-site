"use client";

import Link from "next/link";
import { Button } from "@/components/ui/buttons/button";

function retryDashboard() {
  if (window.location.pathname === "/dashboard-unavailable") {
    window.location.assign("/dashboard");
  } else {
    window.location.reload();
  }
}

export default function DashboardError({
  retry = retryDashboard,
  standalone = false,
}: {
  retry?: () => void;
  standalone?: boolean;
}) {
  const content = (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">Dashboard unavailable</h1>
      <p>We couldn't load your dashboard. Please try again or sign in again.</p>
      <div className="flex flex-wrap items-center gap-4">
        <Button type="button" onClick={retry}>Try again</Button>
        <Link href="/login" className="underline">
          Sign in again
        </Link>
      </div>
    </section>
  );

  return standalone ? (
    <main className="grid min-h-svh place-items-center bg-brand-cream px-6 py-12 text-gray-950">
      {content}
    </main>
  ) : content;
}
