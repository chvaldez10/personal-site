import { PublicLink } from "@/components/layout/PublicNavigation";
import { Button } from "@/components/ui/buttons/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MAX_ROUND_MINUTES } from "@/lib/workouts/limits.mjs";
import type { WorkoutModelOption } from "@/lib/workouts/schema";
import WorkoutSelectField from "./WorkoutSelectField";

export default function WorkoutGenerationControls({
  models,
  availableModelId,
  setModelId,
  generationMode,
  setGenerationMode,
  generationNotes,
  setGenerationNotes,
  generateWorkout,
  canGenerate,
  roundLengthsValid,
  generating,
  hasGeneratedRounds,
  generationError,
  generationNotice,
}: {
  models: WorkoutModelOption[];
  availableModelId: string;
  setModelId: (id: string) => void;
  generationMode: "fresh" | "customize";
  setGenerationMode: (mode: "fresh" | "customize") => void;
  generationNotes: string;
  setGenerationNotes: (notes: string) => void;
  generateWorkout: () => void;
  canGenerate: boolean;
  roundLengthsValid: boolean;
  generating: boolean;
  hasGeneratedRounds: boolean;
  generationError: string;
  generationNotice: string;
}) {
  return (
    <div className="border-t border-orange-200 pt-6">
      <p className="text-xs font-bold tracking-[0.16em] text-highlight uppercase">
        AI session
      </p>
      <p className="mt-2 text-sm leading-6 text-gray-700">
        Generate technical round objectives, then edit anything you want. Each
        generation uses one API request.
      </p>
      <PublicLink
        href="#coaching-audio"
        className="mt-2 inline-block text-sm font-semibold text-orange-800 underline underline-offset-4 hover:text-orange-900 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700"
      >
        Voice and audio settings ↓
      </PublicLink>
      {models.length ? (
        <div className="mt-5 space-y-5">
          <WorkoutSelectField
            label="Model"
            id="ai-model"
            value={availableModelId}
            onValueChange={setModelId}
            options={models.map((model) => ({
              value: model.id,
              label: model.label,
            }))}
          />
          <WorkoutSelectField
            label="Starting point"
            id="generation-mode"
            value={generationMode}
            onValueChange={(value) =>
              setGenerationMode(value === "fresh" ? "fresh" : "customize")
            }
            options={[
              { value: "customize", label: "Use my current rounds" },
              { value: "fresh", label: "Create a new session" },
            ]}
          />
          {generationMode === "customize" && (
            <div>
              <Label htmlFor="ai-notes" className="text-gray-800">
                Extra direction (optional)
              </Label>
              <Textarea
                id="ai-notes"
                value={generationNotes}
                onChange={(event) => setGenerationNotes(event.target.value)}
                maxLength={500}
                rows={3}
                placeholder="e.g. More defensive movement and fewer power shots"
                className="mt-2"
              />
            </div>
          )}
          <Button
            type="button"
            onClick={generateWorkout}
            disabled={!canGenerate}
            className="w-full"
          >
            {generating
              ? "Generating…"
              : hasGeneratedRounds
                ? "Regenerate session"
                : "Generate session"}
          </Button>
          {generationMode === "customize" && !roundLengthsValid && (
            <p className="text-sm text-orange-900">
              Set every round length from 1 to {MAX_ROUND_MINUTES} minutes
              first.
            </p>
          )}
          <p role="alert" className="text-sm text-red-700">
            {generationError}
          </p>
          <p aria-live="polite" className="text-sm text-gray-700">
            {generationNotice}
          </p>
        </div>
      ) : (
        <p className="mt-3 text-sm leading-6 text-gray-700">
          AI models are unavailable. Check the server API key and model access,
          then refresh this page.
        </p>
      )}
    </div>
  );
}
