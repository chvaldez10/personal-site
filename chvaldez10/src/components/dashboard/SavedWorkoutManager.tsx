"use client";

import Link from "next/link";
import { useConvexAuth, useMutation, usePaginatedQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { dashboardSections } from "@/constants/dashboard";
import OverviewSection from "./OverviewSection";
import { useRowAction } from "./useRowAction";
import { Button } from "@/components/ui/buttons/button";
import PaginatedListFooter from "@/components/ui/PaginatedListFooter";
import DashboardSessionStatus from "./DashboardSessionStatus";

export default function SavedWorkoutManager({
  preview = false,
}: {
  preview?: boolean;
}) {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const {
    results: workouts,
    status,
    loadMore,
  } = usePaginatedQuery(
    api.shadowboxingWorkouts.page,
    isAuthenticated ? {} : "skip",
    { initialNumItems: preview ? 3 : 12 },
  );
  const remove = useMutation(api.shadowboxingWorkouts.remove);
  const action = useRowAction();

  async function removeWorkout(id: Id<"shadowboxingWorkouts">, title: string) {
    if (!window.confirm(`Delete “${title}” permanently?`)) return;
    await action.run(
      id,
      () => remove({ id }),
      "Session deleted.",
      "Could not delete the session. Please try again.",
    );
  }

  if (isLoading || !isAuthenticated)
    return <DashboardSessionStatus loading={isLoading} />;

  return (
    <div className="min-w-0">
      {preview ? (
        <OverviewSection
          title="Recent sessions"
          href={dashboardSections.workouts.href}
        />
      ) : (
        <Button asChild>
          <Link href="/hobbies/mma#shadowboxing">Build a session</Link>
        </Button>
      )}
      {status === "LoadingFirstPage" ? (
        <p className="mt-6 text-sm text-gray-700">Loading sessions…</p>
      ) : workouts.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-orange-200 bg-card p-6 text-sm text-gray-700">
          No saved sessions yet. Build one on the MMA page and save it here.
        </p>
      ) : (
        <ul className={preview ? "divide-y" : "mt-6 grid gap-4 sm:grid-cols-2"}>
          {workouts.map((workout) =>
            preview ? (
              <li key={workout._id}>
                <Link
                  className="block rounded-md py-4 hover:text-highlight"
                  href={`/hobbies/mma?workout=${workout._id}#shadowboxing`}
                >
                  <span className="block truncate font-semibold">
                    {workout.title}
                  </span>
                  <span className="mt-1 block text-sm text-muted-foreground">
                    {workout.discipline} · {workout.roundCount}{" "}
                    {workout.roundCount === 1 ? "round" : "rounds"} ·{" "}
                    {workout.totalMinutes} min
                  </span>
                </Link>
              </li>
            ) : (
              <li
                key={workout._id}
                aria-busy={action.pending(workout._id)}
                className="min-w-0 wrap-anywhere rounded-xl border border-orange-100 bg-card p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="min-w-0 text-lg font-semibold text-heading">
                    {workout.title}
                  </h2>
                  <time
                    className="shrink-0 text-xs text-gray-600"
                    dateTime={new Date(workout.updatedAt).toISOString()}
                  >
                    {new Date(workout.updatedAt).toLocaleDateString()}
                  </time>
                </div>
                <p className="mt-2 text-sm text-gray-700">
                  {workout.discipline} · {workout.focus} · {workout.roundCount}{" "}
                  {workout.roundCount === 1 ? "round" : "rounds"} ·{" "}
                  {workout.totalMinutes} min
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Button asChild size="sm">
                    <Link
                      href={`/hobbies/mma?workout=${workout._id}#shadowboxing`}
                    >
                      Edit and practice
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() =>
                      void removeWorkout(workout._id, workout.title)
                    }
                    disabled={action.pending(workout._id)}
                  >
                    {action.pending(workout._id) ? "Deleting…" : "Delete"}
                  </Button>
                </div>
                {action.error(workout._id) && (
                  <p role="alert" className="mt-2 text-sm text-red-700">
                    {action.error(workout._id)}
                  </p>
                )}
              </li>
            ),
          )}
        </ul>
      )}
      {preview && (
        <Button asChild variant="link" className="px-0 text-highlight">
          <Link href={dashboardSections.workouts.preview}>Build a session</Link>
        </Button>
      )}
      {!preview && (
        <PaginatedListFooter
          status={status}
          count={workouts.length}
          itemLabel="sessions"
          onLoadMore={() => loadMore(12)}
        />
      )}
    </div>
  );
}
