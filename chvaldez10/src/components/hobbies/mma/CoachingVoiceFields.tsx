import type {
  VoiceModelOption,
  VoiceOption,
} from "@/lib/workouts/audio/schema";
import WorkoutSelectField from "./WorkoutSelectField";

export default function CoachingVoiceFields({
  source,
  hasGeneratedRounds,
  selectedModel,
  selectedVoice,
  models,
  availableVoices,
  voiceDescription,
  disabled,
  onSourceChange,
  onModelChange,
  onVoiceChange,
}: {
  source: "edited" | "generated";
  hasGeneratedRounds: boolean;
  selectedModel: string;
  selectedVoice: string;
  models: VoiceModelOption[];
  availableVoices: VoiceOption[];
  voiceDescription: string | undefined;
  disabled: boolean;
  onSourceChange: (value: string) => void;
  onModelChange: (value: string) => void;
  onVoiceChange: (value: string) => void;
}) {
  return (
    <div className="mt-6 grid gap-5 sm:grid-cols-3">
      <WorkoutSelectField
        label="Session"
        id="workout-source"
        value={source}
        onValueChange={onSourceChange}
        disabled={disabled}
        options={[
          { value: "edited", label: "Current edited session" },
          ...(hasGeneratedRounds
            ? [{ value: "generated", label: "Last AI session" }]
            : []),
        ]}
      />
      <WorkoutSelectField
        label="Voice model"
        id="voice-model"
        value={selectedModel}
        onValueChange={onModelChange}
        disabled={disabled}
        options={models.map((model) => ({
          value: model.id,
          label: model.label,
        }))}
      />
      <WorkoutSelectField
        label="Coach voice"
        id="coach-voice"
        value={selectedVoice}
        onValueChange={onVoiceChange}
        disabled={disabled}
        options={availableVoices.map((voice) => ({
          value: voice.id,
          label: voice.label,
        }))}
      >
        <p className="mt-2 text-sm text-gray-600">{voiceDescription}</p>
      </WorkoutSelectField>
    </div>
  );
}
