"use client";

import { Button } from "@/components/ui/buttons/button";
import { SortableList } from "@/components/ui/SortableList";
import type { WorkoutRound } from "@/lib/workouts/draft";
import { MAX_WORKOUT_ROUNDS } from "@/lib/workouts/limits.mjs";
import RoundEditor from "./RoundEditor";

export default function WorkoutRounds({
  rounds,
  canAdd,
  onAdd,
  onUpdate,
  onMove,
  onRemove,
}: {
  rounds: WorkoutRound[];
  canAdd: boolean;
  onAdd: () => void;
  onUpdate: (id: number, changes: Partial<Omit<WorkoutRound, "id">>) => void;
  onMove: (sourceId: number, targetId: number) => void;
  onRemove: (id: number) => void;
}) {
  function moveRound(index: number, direction: -1 | 1) {
    const target = rounds[index + direction];
    if (target) onMove(rounds[index].id, target.id);
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-gray-900">Rounds</h3>
          <p className="mt-1 text-sm text-gray-600">
            Drag a round by its handle or use Up and Down. Set a name, length,
            and technical objective for each round. Sessions support up to{" "}
            {MAX_WORKOUT_ROUNDS} rounds.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={onAdd}
          disabled={!canAdd}
        >
          Add round
        </Button>
      </div>

      {rounds.length === 0 ? (
        <p className="mt-5 rounded-2xl border border-dashed border-orange-300 p-8 text-center text-gray-700">
          No rounds yet. Add one to build your session.
        </p>
      ) : (
        <SortableList
          ids={rounds.map((round) => round.id)}
          className="mt-5 space-y-4"
          autoScroll={false}
          onMove={onMove}
        >
          {rounds.map((round, index) => (
            <RoundEditor
              key={round.id}
              round={round}
              index={index}
              count={rounds.length}
              onUpdate={onUpdate}
              onMove={moveRound}
              onRemove={onRemove}
            />
          ))}
        </SortableList>
      )}
    </>
  );
}
