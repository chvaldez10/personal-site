import { useEffect, useRef, useState } from "react";
import {
  hydrateWorkoutDraft,
  initialWorkoutDraft,
  serializeWorkoutDraft,
  workoutDraftKey,
  workoutDraftSchema,
  type WorkoutDraft,
} from "@/lib/workouts/draft";

function clearLocalWorkoutDraft() {
  try {
    window.localStorage.removeItem(workoutDraftKey);
  } catch {
    /* Browser storage is optional. */
  }
}

export function useWorkoutDraft(
  isOwner: boolean,
  setSaveError: (message: string) => void,
  setSaveNotice: (message: string) => void,
) {
  const [draft, setDraft] = useState(initialWorkoutDraft);
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    serializeWorkoutDraft(initialWorkoutDraft),
  );
  const [draftReady, setDraftReady] = useState(false);
  const nextRoundId = useRef(initialWorkoutDraft.rounds.length + 1);
  const currentSnapshot = serializeWorkoutDraft(draft);
  const hasUnsavedChanges = currentSnapshot !== savedSnapshot;

  useEffect(() => {
    if (!isOwner) return;
    const timer = window.setTimeout(() => {
      if (new URLSearchParams(window.location.search).has("workout")) return;
      try {
        const raw = window.localStorage.getItem(workoutDraftKey);
        if (raw) {
          const parsed = workoutDraftSchema.safeParse(JSON.parse(raw));
          if (parsed.success) {
            const restored = hydrateWorkoutDraft(parsed.data);
            setDraft(restored);
            nextRoundId.current = restored.rounds.length + 1;
            setSaveNotice(
              "Restored your unsaved session draft from this browser.",
            );
          } else setSaveError("The local draft could not be restored.");
        }
      } catch {
        setSaveError(
          "Browser storage is unavailable. Use Save session to keep your plan.",
        );
      }
      setDraftReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [isOwner, setSaveError, setSaveNotice]);

  useEffect(() => {
    if (!draftReady || !isOwner) return;
    if (!hasUnsavedChanges) {
      clearLocalWorkoutDraft();
      return;
    }
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(workoutDraftKey, currentSnapshot);
      } catch {
        setSaveError(
          "Browser storage is unavailable. Use Save session to keep your plan.",
        );
      }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [draftReady, hasUnsavedChanges, isOwner, currentSnapshot, setSaveError]);

  // A saved session uses its URL instead of the browser's unsaved draft.
  function markSaved(snapshot = currentSnapshot) {
    setSavedSnapshot(snapshot);
    setDraftReady(false);
    clearLocalWorkoutDraft();
  }

  function loadDraft(loaded: WorkoutDraft) {
    setDraft(loaded);
    nextRoundId.current = loaded.rounds.length + 1;
    markSaved(serializeWorkoutDraft(loaded));
  }

  function allocateRoundId() {
    return nextRoundId.current++;
  }

  return {
    draft,
    setDraft,
    allocateRoundId,
    hasUnsavedChanges,
    markSaved,
    loadDraft,
  };
}
