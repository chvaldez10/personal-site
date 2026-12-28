import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { disciplines, focuses } from "@/lib/workouts/schema";
import {
  MAX_PRACTICE_MINUTES,
  MAX_ROUND_MINUTES,
} from "@/lib/workouts/limits.mjs";
import type { WorkoutDraft } from "@/lib/workouts/draft";
import { workoutInputClass } from "./fieldStyles";
import WorkoutSelectField from "./WorkoutSelectField";

export default function WorkoutPracticeFields({
  draft,
  targetValid,
  roundLengthValid,
  updateDraft,
  changeRoundLength,
}: {
  draft: Pick<
    WorkoutDraft,
    "targetMinutes" | "roundLengthMinutes" | "discipline" | "focus"
  >;
  targetValid: boolean;
  roundLengthValid: boolean;
  updateDraft: (changes: Partial<WorkoutDraft>) => void;
  changeRoundLength: (value: string) => void;
}) {
  const { targetMinutes, roundLengthMinutes, discipline, focus } = draft;
  return (
    <>
      <div>
        <Label htmlFor="workout-duration" className="text-gray-800">
          Practice time (minutes)
        </Label>
        <Input
          id="workout-duration"
          type="number"
          min={1}
          max={MAX_PRACTICE_MINUTES}
          step={1}
          value={targetMinutes}
          onChange={(event) =>
            updateDraft({ targetMinutes: event.target.value })
          }
          aria-invalid={!targetValid}
          aria-describedby="workout-duration-help"
          className={workoutInputClass}
        />
        <p id="workout-duration-help" className="mt-2 text-xs text-gray-600">
          Start with one 3-minute round; adjust the time when you need to.
        </p>
      </div>
      <div>
        <Label htmlFor="round-length" className="text-gray-800">
          Round length (minutes)
        </Label>
        <Input
          id="round-length"
          type="number"
          min={1}
          max={MAX_ROUND_MINUTES}
          step={1}
          value={roundLengthMinutes}
          onChange={(event) => changeRoundLength(event.target.value)}
          aria-invalid={!roundLengthValid}
          aria-describedby="round-length-help"
          className={workoutInputClass}
        />
        <p id="round-length-help" className="mt-2 text-xs text-gray-600">
          Updates every round. You can still edit each round&apos;s minutes.
        </p>
      </div>
      <WorkoutSelectField
        label="Style"
        id="workout-discipline"
        value={discipline}
        onValueChange={(value) => updateDraft({ discipline: value })}
        options={disciplines.map((option) => ({
          value: option,
          label: option,
        }))}
      />
      <WorkoutSelectField
        label="Training focus"
        id="training-focus"
        value={focus}
        onValueChange={(value) => updateDraft({ focus: value })}
        options={focuses.map((option) => ({
          value: option,
          label: option,
        }))}
      />
    </>
  );
}
