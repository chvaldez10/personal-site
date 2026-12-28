import { ChevronRight } from "lucide-react";
import type { Doc } from "@convex/_generated/dataModel";
import { Button } from "@/components/ui/buttons/button";
import GroupDialog from "./GroupDialog";
import OrderList from "./OrderList";
import { songCount, type Group } from "./groups";

export default function GroupList({
  groups,
  locked,
  busy,
  orderError,
  reorderGroups,
  showSongs,
  changeVisibility,
  automaticColor,
  onRemoved,
}: {
  groups: (Group & Pick<Doc<"kpopGroups">, "hidden">)[];
  locked: boolean;
  busy: boolean;
  orderError: string;
  reorderGroups: (id: Group["_id"], targetId: Group["_id"]) => void;
  showSongs: (id: Group["_id"]) => void;
  changeVisibility: (id: Group["_id"]) => void;
  automaticColor: (name: string, group: Group) => string;
  onRemoved: () => void;
}) {
  if (groups.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Add a group to start featuring songs.
      </p>
    );
  }

  return (
    <div className="rounded-xl border px-3 py-2 sm:px-5" aria-busy={busy}>
      <OrderList
        items={groups}
        itemId={(group) => group._id}
        name={(group) => group.name}
        label="Group order"
        onMove={reorderGroups}
        disabled={locked}
      >
        {(group) => (
          <>
            <Button
              type="button"
              variant="ghost"
              disabled={locked}
              aria-label={`Open songs for ${group.name}`}
              onClick={() => showSongs(group._id)}
              className="h-auto min-w-0 flex-1 justify-between gap-1 px-1 text-left whitespace-normal hover:bg-tint sm:px-3"
            >
              <span className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <span className="wrap-anywhere font-semibold">
                  {group.name}
                </span>
                <span className="shrink-0 text-xs font-normal text-muted-foreground sm:text-sm">
                  {songCount(group)}
                </span>
              </span>
              <ChevronRight
                className="text-muted-foreground"
                aria-hidden="true"
              />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={locked}
              aria-label={`${group.hidden ? "Show" : "Hide"} ${group.name} on the public page`}
              onClick={() => changeVisibility(group._id)}
            >
              {group.hidden ? "Show" : "Hide"}
            </Button>
            <GroupDialog
              defaultColor={(name) => automaticColor(name, group)}
              onRemoved={onRemoved}
              group={group}
              disabled={locked}
            />
          </>
        )}
      </OrderList>
      {orderError && (
        <p role="alert" className="py-2 text-sm text-red-700">
          {orderError}
        </p>
      )}
    </div>
  );
}
