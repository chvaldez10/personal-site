"use client";

import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/buttons/button";
import { useAction, useConvexAuth, useQuery } from "convex/react";
import { useEffect, useState } from "react";
import { api } from "@convex/_generated/api";
import DashboardSessionStatus from "../DashboardSessionStatus";
import SnapshotReport from "./SnapshotReport";

export default function ShowpassDashboard() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const result = useQuery(
    api.showpass.forDashboard,
    isAuthenticated ? {} : "skip",
  );
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = window.setInterval(tick, 30000);
    return () => window.clearInterval(timer);
  }, []);
  if (isLoading || !isAuthenticated)
    return <DashboardSessionStatus loading={isLoading} />;
  if (result === undefined || now === null)
    return <output>Loading Showpass data…</output>;
  return (
    <SnapshotReport result={result} now={now}>
      <ManualRefresh />
    </SnapshotReport>
  );
}

function ManualRefresh() {
  const refresh = useAction(api.showpassRefresh.refreshNow);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function run() {
    setBusy(true);
    setMessage("");
    try {
      const count = await refresh({});
      setMessage(
        count === null
          ? "Another refresh just started. Try again in 20 seconds."
          : count === 1
            ? "Saved 1 event."
            : "Saved " + count + " events.",
      );
    } catch {
      setMessage(
        "Couldn’t confirm the refresh. Check the last successful fetch before retrying.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mt-4">
      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        <Button type="button" onClick={run} disabled={busy}>
          <RefreshCw
            aria-hidden="true"
            className={busy ? "motion-safe:animate-spin" : undefined}
          />
          {busy ? "Refreshing…" : "Refresh now"}
        </Button>
        <p className="text-sm text-muted-foreground">
          Overrides today’s results for everyone, even if the search returns no
          events. The scheduled fetch stays on.
        </p>
      </div>
      <output className="mt-2 block text-sm font-medium empty:hidden">
        {message}
      </output>
    </div>
  );
}
