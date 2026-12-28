import Link from "next/link";
import type { PaginationStatus } from "convex/react";
import { Button } from "@/components/ui/buttons/button";
import PaginatedListFooter from "@/components/ui/PaginatedListFooter";
import WorkoutSelectField from "./WorkoutSelectField";

export default function SavedWorkoutPicker({
  savedWorkouts,
  savedWorkoutId,
  workoutName,
  hasUnsavedChanges,
  selectedSavedId,
  setSelectedSavedId,
  requestPending,
  loadingSaved,
  loadSelectedWorkout,
  savedStatus,
  onLoadMore,
  saveError,
  saveNotice,
}: {
  savedWorkouts: { _id: string; title: string }[];
  savedWorkoutId: string | null;
  workoutName: string;
  hasUnsavedChanges: boolean;
  selectedSavedId: string;
  setSelectedSavedId: (id: string) => void;
  requestPending: boolean;
  loadingSaved: boolean;
  loadSelectedWorkout: () => void;
  savedStatus: PaginationStatus;
  onLoadMore: () => void;
  saveError: string;
  saveNotice: string;
}) {
  return (
    <div className="border-t border-orange-200 pt-6">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-bold tracking-[0.16em] text-highlight uppercase">
          Saved sessions
        </p>
        <Link
          href="/dashboard/workouts"
          className="text-sm font-semibold text-orange-800 underline underline-offset-4 hover:text-orange-900 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700"
        >
          Dashboard
        </Link>
      </div>
      <p className="mt-2 text-sm leading-6 text-gray-700">
        Review and save your plan from Preview and save below. Open a saved plan
        here, or manage them in the dashboard.
      </p>
      {savedWorkoutId && hasUnsavedChanges && (
        <p className="mt-2 text-xs text-orange-900">Unsaved changes</p>
      )}
      {savedWorkouts.length > 0 && (
        <div className="mt-5 border-t border-orange-200 pt-5">
          <WorkoutSelectField
            label="Open a saved session"
            id="saved-workout-list"
            value={selectedSavedId}
            onValueChange={setSelectedSavedId}
            disabled={requestPending}
            options={[
              ...savedWorkouts.map((workout) => ({
                value: workout._id,
                label: workout.title,
              })),
              ...(savedWorkoutId &&
              !savedWorkouts.some((workout) => workout._id === savedWorkoutId)
                ? [{ value: savedWorkoutId, label: workoutName }]
                : []),
            ]}
            placeholder="Choose a session"
          />
          <Button
            type="button"
            variant="outline"
            onClick={loadSelectedWorkout}
            disabled={!selectedSavedId || requestPending}
            className="mt-3"
          >
            {loadingSaved ? "Loading…" : "Load session"}
          </Button>
          <PaginatedListFooter
            status={savedStatus}
            count={savedWorkouts.length}
            itemLabel="sessions"
            onLoadMore={onLoadMore}
          />
        </div>
      )}
      {saveError && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {saveError}
        </p>
      )}
      {saveNotice && (
        <p aria-live="polite" className="mt-3 text-sm text-gray-700">
          {saveNotice}
        </p>
      )}
    </div>
  );
}
