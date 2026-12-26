import { pageMetadata } from "@/lib/pageMetadata";
import { arenas } from "@/components/hobbies/arena/arena-config";
import ArenaHero from "@/components/hobbies/arena/ArenaHero";
import {
  OctagonClock,
  OctagonClockProvider,
} from "@/components/hobbies/mma/OctagonClock";
import ShadowboxingWorkoutBuilder from "@/components/hobbies/mma/ShadowboxingWorkoutBuilder";
import { availableAudioOptions } from "@/lib/workouts/audio/models.server";
import { availableWorkoutModels } from "@/lib/workouts/models.server";
import { workoutOwnerAccess } from "@/lib/workouts/owner.server";

export const metadata = pageMetadata({
  title: "MMA | Christian Valdez",
  description: "Christian Valdez's MMA hub and shadowboxing training space.",
  image: arenas.octagon,
});

export default async function MmaPage() {
  const isOwner = (await workoutOwnerAccess()).status === "owner";
  const [models, audioOptions] = isOwner
    ? await Promise.all([availableWorkoutModels(), availableAudioOptions()])
    : [[], { models: [], voices: [] }];

  return (
    <OctagonClockProvider>
      <div className="pt-(--site-nav-height)">
        <ArenaHero
          scene="octagon"
          title="MMA"
          destination={{
            href: "#shadowboxing",
            label: "Shadowboxing practice",
            primary: true,
          }}
          scoreboard={<OctagonClock />}
        >
          <p className="mt-3 max-w-72 text-sm leading-relaxed text-orange-50 sm:max-w-96 sm:text-base">
            {isOwner
              ? "Build a shadowboxing session and follow your rounds on the corner timer."
              : "Build a shadowboxing session with an objective for each round."}
          </p>
        </ArenaHero>
      </div>

      <section
        id="shadowboxing"
        tabIndex={-1}
        aria-labelledby="shadowboxing-heading"
        className="scroll-mt-(--site-nav-height) bg-card py-24 sm:py-32"
      >
        <div className="home-container">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.22em] text-highlight uppercase">
              Training
            </p>
            <h2
              id="shadowboxing-heading"
              className="mt-4 text-3xl font-bold tracking-tight text-gray-900 sm:text-5xl"
            >
              Shadowboxing practice
            </h2>
            <p className="mt-5 text-base leading-7 text-gray-700">
              Take a few minutes to work on one skill before or after training,
              or during a break. Set a technical objective for each round, then
              practice at your own pace.{" "}
              {isOwner && "You can also generate a plan with AI."}
            </p>
          </div>
          <ShadowboxingWorkoutBuilder
            isOwner={isOwner}
            models={models}
            voiceModels={audioOptions.models}
            voices={audioOptions.voices}
          />
        </div>
      </section>
    </OctagonClockProvider>
  );
}
