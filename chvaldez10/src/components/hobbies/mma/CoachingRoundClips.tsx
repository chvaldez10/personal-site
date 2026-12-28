import {
  audioRequestText,
  type AudioRequest,
} from "@/lib/workouts/audio/schema";
import { clipCaptionSource } from "@/lib/workouts/audio/captions";
import { signature } from "@/lib/workouts/audio/clips.client";
import type { WorkoutRound } from "@/lib/workouts/draft";

export default function CoachingRoundClips({
  activeRounds,
  transitions,
  clips,
}: {
  activeRounds: WorkoutRound[];
  transitions: Extract<AudioRequest, { kind: "transition" }>[];
  clips: Record<string, string>;
}) {
  return (
    <ol className="mt-6 grid gap-3 sm:grid-cols-2">
      {activeRounds.map((round, index) => {
        const request = transitions[index];
        const clip = clips[signature(request)];
        if (!clip) return null;
        return (
          <li
            key={round.id}
            className="rounded-xl border border-orange-200 bg-card p-4"
          >
            <p className="text-sm font-semibold text-gray-900">
              Round {index + 1}: {round.name.trim() || "Untitled round"}
            </p>
            <audio
              controls
              src={clip}
              aria-label={`Round ${index + 1} coaching introduction`}
              className="mt-3 w-full"
            >
              <track
                kind="captions"
                src={clipCaptionSource(audioRequestText(request))}
                srcLang="en"
                label="English"
              />
            </audio>
          </li>
        );
      })}
    </ol>
  );
}
