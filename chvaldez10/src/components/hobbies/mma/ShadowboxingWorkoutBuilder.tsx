"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  useConvex,
  useConvexAuth,
  useMutation,
  usePaginatedQuery,
} from "convex/react";
import { api } from "@convex/_generated/api";
import type { Doc, Id } from "@convex/_generated/dataModel";
import { z } from "zod";
import CoachingAudioBuilder from "./CoachingAudioBuilder";
import { useWorkoutDraft } from "./useWorkoutDraft";
import SavedWorkoutPicker from "./SavedWorkoutPicker";
import WorkoutGenerationControls from "./WorkoutGenerationControls";
import WorkoutPracticeFields from "./WorkoutPracticeFields";
import WorkoutRounds from "./WorkoutRounds";
import WorkoutPreviewDialog from "./WorkoutPreviewDialog";
import type {
  VoiceModelOption,
  VoiceOption,
} from "@/lib/workouts/audio/schema";
import {
  workoutErrorMessage,
  workoutSchema,
  type WorkoutModelOption,
} from "@/lib/workouts/schema";
import { savedWorkoutSchema } from "@/lib/workouts/saved";
import {
  MAX_PRACTICE_MINUTES,
  MAX_ROUND_MINUTES,
  MAX_SESSION_MINUTES,
  MAX_WORKOUT_ROUNDS,
} from "@/lib/workouts/limits.mjs";
import {
  hydrateWorkoutDraft,
  minutes,
  moveWorkoutRound,
  summarizeWorkoutRounds,
  type WorkoutDraft,
  type WorkoutRound,
} from "@/lib/workouts/draft";

const generationResponseSchema = z.object({ workout: workoutSchema });

function replaceWorkoutInUrl(id: Id<"shadowboxingWorkouts">) {
  const url = new URL(window.location.href);
  url.searchParams.set("workout", id);
  window.history.replaceState(window.history.state, "", url);
}

export default function ShadowboxingWorkoutBuilder({
  isOwner,
  models,
  voiceModels,
  voices,
}: {
  isOwner: boolean;
  models: WorkoutModelOption[];
  voiceModels: VoiceModelOption[];
  voices: VoiceOption[];
}) {
  const [saveError, setSaveError] = useState("");
  const [saveNotice, setSaveNotice] = useState("");
  const {
    draft,
    setDraft,
    allocateRoundId,
    hasUnsavedChanges,
    markSaved,
    loadDraft,
  } = useWorkoutDraft(isOwner, setSaveError, setSaveNotice);
  const {
    title: workoutName,
    targetMinutes,
    roundLengthMinutes,
    discipline,
    focus,
    rounds,
  } = draft;
  const [savedWorkoutId, setSavedWorkoutId] =
    useState<Id<"shadowboxingWorkouts"> | null>(null);
  const [selectedSavedId, setSelectedSavedId] = useState("");
  const [saving, setSaving] = useState(false);
  const [loadingSaved, setLoadingSaved] = useState(false);
  const [workoutSession, setWorkoutSession] = useState(0);
  const loadedFromUrl = useRef(false);
  const { isAuthenticated } = useConvexAuth();
  const convex = useConvex();
  const {
    results: savedWorkouts,
    status: savedStatus,
    loadMore: loadMoreSaved,
  } = usePaginatedQuery(
    api.shadowboxingWorkouts.page,
    isOwner && isAuthenticated ? {} : "skip",
    { initialNumItems: 12 },
  );
  const saveToConvex = useMutation(api.shadowboxingWorkouts.save);
  const [modelId, setModelId] = useState(models[0]?.id ?? "");
  const [generationMode, setGenerationMode] = useState<"customize" | "fresh">(
    "customize",
  );
  const [generationNotes, setGenerationNotes] = useState("");
  const [generating, setGenerating] = useState(false);
  const [generationError, setGenerationError] = useState("");
  const [generationNotice, setGenerationNotice] = useState("");
  const [lastGeneratedRounds, setLastGeneratedRounds] = useState<
    WorkoutRound[]
  >([]);

  const requestPending = saving || loadingSaved || generating;
  const target = minutes(targetMinutes, MAX_PRACTICE_MINUTES);
  const roundLength = minutes(roundLengthMinutes, MAX_ROUND_MINUTES);
  const { lengths, plannedMinutes, hasRequiredText } =
    summarizeWorkoutRounds(rounds);
  const roundLengthsValid = lengths !== null;
  const canPreview = target !== null && roundLengthsValid && hasRequiredText;
  const canGenerate =
    !requestPending &&
    target !== null &&
    roundLength !== null &&
    (generationMode === "fresh" || roundLengthsValid);
  const availableModelId = models.some((model) => model.id === modelId)
    ? modelId
    : (models[0]?.id ?? "");

  function applySavedWorkout(workout: Doc<"shadowboxingWorkouts">) {
    const loaded = hydrateWorkoutDraft({
      title: workout.title,
      targetMinutes: String(workout.targetMinutes),
      roundLengthMinutes: String(workout.roundLengthMinutes),
      discipline: workout.discipline,
      focus: workout.focus,
      rounds: workout.rounds.map((round) => ({
        ...round,
        lengthMinutes: String(round.lengthMinutes),
      })),
    });
    loadDraft(loaded);
    setSavedWorkoutId(workout._id);
    setSelectedSavedId(workout._id);
    setLastGeneratedRounds([]);
    setGenerationNotice("");
    setWorkoutSession((current) => current + 1);
    setSaveError("");
    setSaveNotice(`Loaded ${workout.title}.`);
    replaceWorkoutInUrl(workout._id);
  }

  const onUrlWorkoutLoaded = useEffectEvent(applySavedWorkout);

  useEffect(() => {
    if (loadedFromUrl.current || !isOwner || !isAuthenticated) return;
    const id = new URLSearchParams(window.location.search).get("workout");
    if (!id) {
      loadedFromUrl.current = true;
      return;
    }
    let cancelled = false;
    void convex
      .query(api.shadowboxingWorkouts.get, { id })
      .then((workout) => {
        if (cancelled) return;
        loadedFromUrl.current = true;
        if (workout) onUrlWorkoutLoaded(workout);
        else
          setSaveError(
            "That saved session is unavailable. Choose another session or start a new draft.",
          );
      })
      .catch(() => {
        if (!cancelled)
          setSaveError(
            "The saved session could not be loaded. Try opening it again from the dashboard.",
          );
      });
    return () => {
      cancelled = true;
    };
  }, [convex, isOwner, isAuthenticated]);

  async function saveWorkout(asNew = false) {
    if (requestPending || !isOwner || !isAuthenticated) return;
    setSaveError("");
    setSaveNotice("");
    const parsed = savedWorkoutSchema.safeParse({
      title: workoutName,
      discipline,
      focus,
      targetMinutes: target,
      roundLengthMinutes: roundLength,
      rounds: rounds.map((round) => ({
        ...round,
        lengthMinutes: Number(round.lengthMinutes),
      })),
    });
    if (!parsed.success) {
      setSaveError(
        `Add a name and complete 1–${MAX_WORKOUT_ROUNDS} rounds with coaching cues. Workouts can be up to ${MAX_SESSION_MINUTES} minutes.`,
      );
      return;
    }
    setSaving(true);
    try {
      const id = await saveToConvex({
        id: asNew ? undefined : (savedWorkoutId ?? undefined),
        ...parsed.data,
      });
      setSavedWorkoutId(id);
      setSelectedSavedId(id);
      markSaved();
      setSaveNotice(
        asNew || !savedWorkoutId
          ? "Session saved. Keep tuning it anytime."
          : "Session changes saved.",
      );
      replaceWorkoutInUrl(id);
    } catch {
      setSaveError(
        "Could not save the session. Check your connection and try again.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function loadSelectedWorkout() {
    if (!selectedSavedId || requestPending) return;
    if (
      hasUnsavedChanges &&
      !window.confirm("Replace your unsaved session changes?")
    )
      return;
    setLoadingSaved(true);
    setSaveError("");
    try {
      const workout = await convex.query(api.shadowboxingWorkouts.get, {
        id: selectedSavedId,
      });
      if (workout) applySavedWorkout(workout);
      else
        setSaveError(
          "That saved session is unavailable. Your current draft is still here.",
        );
    } catch {
      setSaveError(
        "Could not load the session. Your current draft is still here. Please try again.",
      );
    } finally {
      setLoadingSaved(false);
    }
  }

  function updateDraft(changes: Partial<WorkoutDraft>) {
    setDraft((current) => ({ ...current, ...changes }));
  }

  function updateRounds(update: (current: WorkoutRound[]) => WorkoutRound[]) {
    setDraft((current) => ({ ...current, rounds: update(current.rounds) }));
  }

  function updateRound(id: number, changes: Partial<Omit<WorkoutRound, "id">>) {
    updateRounds((current) =>
      current.map((round) =>
        round.id === id ? { ...round, ...changes } : round,
      ),
    );
  }

  function changeRoundLength(value: string) {
    const length = minutes(value, MAX_ROUND_MINUTES);
    setDraft((current) => ({
      ...current,
      roundLengthMinutes: value,
      rounds:
        length === null
          ? current.rounds
          : current.rounds.map((round) => ({
              ...round,
              lengthMinutes: String(length),
            })),
    }));
  }

  function addRound() {
    if (roundLength === null || rounds.length >= MAX_WORKOUT_ROUNDS) return;
    const id = allocateRoundId();
    updateRounds((current) => [
      ...current,
      {
        id,
        name: "",
        lengthMinutes: String(roundLength),
        objective: "",
        coachingCue: "",
        techniqueReminder: "",
      },
    ]);
  }

  async function generateWorkout() {
    if (
      requestPending ||
      target === null ||
      roundLength === null ||
      !availableModelId
    )
      return;
    if (generationMode === "customize" && !roundLengthsValid) {
      setGenerationError(
        `Set every round length from 1 to ${MAX_ROUND_MINUTES} minutes first.`,
      );
      return;
    }

    setGenerating(true);
    setGenerationError("");
    setGenerationNotice("");
    try {
      const response = await fetch("/api/workouts/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          modelId: availableModelId,
          mode: generationMode,
          targetMinutes: target,
          preferredRoundMinutes: roundLength,
          discipline,
          focus,
          notes: generationMode === "customize" ? generationNotes : "",
          currentRounds:
            generationMode === "customize"
              ? rounds.slice(0, MAX_WORKOUT_ROUNDS).map((round) => ({
                  name: round.name,
                  lengthMinutes:
                    minutes(round.lengthMinutes, MAX_ROUND_MINUTES) ??
                    roundLength,
                  objective: round.objective,
                  coachingCue: round.coachingCue,
                  techniqueReminder: round.techniqueReminder,
                }))
              : [],
          previousObjectives: lastGeneratedRounds.map(
            (round) => round.objective,
          ),
        }),
      });
      const payload: unknown = await response.json();
      if (!response.ok) {
        setGenerationError(
          workoutErrorMessage(
            payload,
            "The session could not be generated. Please try again.",
          ),
        );
        return;
      }
      const parsed = generationResponseSchema.safeParse(payload);
      if (!parsed.success) {
        setGenerationError(
          "The AI returned an invalid session. Please try again.",
        );
        return;
      }
      const generated = parsed.data.workout.rounds;
      const nextRounds = generated.map((round) => ({
        ...round,
        id: allocateRoundId(),
        lengthMinutes: String(round.lengthMinutes),
      }));
      updateDraft({ rounds: nextRounds });
      setLastGeneratedRounds(nextRounds);
      setGenerationNotice(
        "Session generated. Edit any round or regenerate it.",
      );
    } catch {
      setGenerationError(
        "The AI service could not be reached. Your current session is still here.",
      );
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] lg:items-start">
      <div className="rounded-2xl border border-orange-200 bg-brand-cream p-6 shadow-sm sm:p-8">
        <h3 className="text-xl font-bold text-gray-900">Practice setup</h3>
        <div className="mt-6 space-y-5">
          <WorkoutPracticeFields
            draft={draft}
            targetValid={target !== null}
            roundLengthValid={roundLength !== null}
            updateDraft={updateDraft}
            changeRoundLength={changeRoundLength}
          />
          {isOwner && (
            <SavedWorkoutPicker
              savedWorkouts={savedWorkouts}
              savedWorkoutId={savedWorkoutId}
              workoutName={workoutName}
              hasUnsavedChanges={hasUnsavedChanges}
              selectedSavedId={selectedSavedId}
              setSelectedSavedId={setSelectedSavedId}
              requestPending={requestPending}
              loadingSaved={loadingSaved}
              loadSelectedWorkout={loadSelectedWorkout}
              savedStatus={savedStatus}
              onLoadMore={() => loadMoreSaved(12)}
              saveError={saveError}
              saveNotice={saveNotice}
            />
          )}
          {isOwner && (
            <WorkoutGenerationControls
              models={models}
              availableModelId={availableModelId}
              setModelId={setModelId}
              generationMode={generationMode}
              setGenerationMode={setGenerationMode}
              generationNotes={generationNotes}
              setGenerationNotes={setGenerationNotes}
              generateWorkout={generateWorkout}
              canGenerate={canGenerate}
              roundLengthsValid={roundLengthsValid}
              generating={generating}
              hasGeneratedRounds={lastGeneratedRounds.length > 0}
              generationError={generationError}
              generationNotice={generationNotice}
            />
          )}
        </div>
      </div>

      <div>
        <WorkoutRounds
          key={workoutSession}
          rounds={rounds}
          canAdd={roundLength !== null && rounds.length < MAX_WORKOUT_ROUNDS}
          onAdd={addRound}
          onUpdate={updateRound}
          onMove={(sourceId, targetId) =>
            updateRounds((current) =>
              moveWorkoutRound(current, sourceId, targetId),
            )
          }
          onRemove={(id) =>
            updateRounds((current) =>
              current.filter((round) => round.id !== id),
            )
          }
        />

        <WorkoutPreviewDialog
          rounds={rounds}
          target={target}
          targetMinutes={targetMinutes}
          plannedMinutes={plannedMinutes}
          roundLengthsValid={roundLengthsValid}
          canPreview={canPreview}
          discipline={discipline}
          focus={focus}
          save={
            isOwner
              ? {
                  title: workoutName,
                  onTitleChange: (title) => updateDraft({ title }),
                  onSave: (asNew) => void saveWorkout(asNew),
                  saved: savedWorkoutId !== null,
                  hasUnsavedChanges,
                  saving,
                  disabled: requestPending || !isAuthenticated,
                  error: saveError,
                  notice: saveNotice,
                }
              : undefined
          }
        />
      </div>
      {isOwner && (
        <div className="lg:col-span-2">
          <CoachingAudioBuilder
            key={workoutSession}
            rounds={rounds}
            generatedRounds={lastGeneratedRounds}
            models={voiceModels}
            voices={voices}
          />
        </div>
      )}
    </div>
  );
}
