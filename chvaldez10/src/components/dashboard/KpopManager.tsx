"use client";

import { useRef, useState } from "react";
import { ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { Button } from "@/components/ui/buttons/button";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import DashboardSessionStatus from "./DashboardSessionStatus";
import DashboardSwitch from "./DashboardSwitch";
import { defaultAlbumColor } from "@/lib/kpop/album";
import GroupDialog from "./k-pop/GroupDialog";
import OrderList from "./k-pop/OrderList";
import SongEditor from "./k-pop/SongEditor";
import { actionError, songCount, type Group } from "./k-pop/groups";

const views = ["Songs", "Groups"] as const;

export default function KpopManager() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const groups = useQuery(
    api.kpop.listGroupsForOwner,
    isAuthenticated ? {} : "skip",
  );
  const moveGroup = useMutation(api.kpop.moveGroup);
  const setGroupHidden = useMutation(api.kpop.setGroupHidden);
  const [view, setView] = useState<(typeof views)[number]>("Songs");
  const [selected, setSelected] = useState("");
  const [savingSong, setSavingSong] = useState(false);
  const [moving, setMoving] = useState(false);
  const [savingVisibility, setSavingVisibility] = useState(false);
  const [orderError, setOrderError] = useState("");
  const createButton = useRef<HTMLButtonElement>(null);
  const picker = useRef<HTMLSelectElement>(null);

  if (isLoading || !isAuthenticated)
    return <DashboardSessionStatus loading={isLoading} />;
  if (!groups)
    return (
      <output className="text-sm text-muted-foreground">Loading groups…</output>
    );

  const active = groups.find((group) => group._id === selected) ?? groups[0];
  if (active && active._id !== selected) setSelected(active._id);
  const positions = new Map<string, number>();
  let ordered = false;
  let featured = 0;
  for (const group of groups) {
    positions.set(group._id, featured);
    if (!group.hidden && group.songs.length) featured++;
    if (group.sortOrder !== undefined) ordered = true;
  }
  const automaticColor = (name: string, group?: Group) => {
    if (!ordered && name && group?.name !== name) {
      return defaultAlbumColor(
        groups.filter(
          (item) =>
            item._id !== group?._id &&
            !item.hidden &&
            item.songs.length &&
            item.name.localeCompare(name) < 0,
        ).length,
      );
    }
    return defaultAlbumColor(
      group ? (positions.get(group._id) ?? 0) : featured,
    );
  };
  const locked = savingSong || moving || savingVisibility;
  const showGroups = view === "Groups" || !active;

  function showSongs(id: Group["_id"]) {
    setSelected(id);
    setView("Songs");
    requestAnimationFrame(() => picker.current?.focus());
  }

  async function changeVisibility(id: Group["_id"]) {
    const group = groups?.find((group) => group._id === id);
    if (locked || !group) return;
    const hidden = !group.hidden;
    setSavingVisibility(true);
    try {
      await setGroupHidden({ id, hidden });
      if (!hidden && !group.songs.length) {
        toast.success("Visibility saved. Add a song to show this group.");
      } else {
        toast.success(hidden ? "Group hidden." : "Group shown.");
      }
    } catch (cause) {
      toast.error(
        actionError(cause, "Could not change group visibility. Try again."),
      );
    } finally {
      setSavingVisibility(false);
    }
  }

  async function reorderGroups(id: Group["_id"], targetId: Group["_id"]) {
    if (!groups || !active || locked) return;
    const from = groups.findIndex((group) => group._id === id);
    const to = groups.findIndex((group) => group._id === targetId);
    if (from < 0 || to < 0 || from === to) return;
    setMoving(true);
    setOrderError("");
    try {
      await moveGroup({
        id,
        targetId,
        placement: from < to ? "after" : "before",
      });
      toast.success("Group order saved.");
    } catch (cause) {
      setOrderError(
        actionError(cause, "Could not save the group order. Please try again."),
      );
    } finally {
      setMoving(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {active && (
          <DashboardSwitch
            label="K-pop editor"
            options={views}
            value={view}
            onChange={setView}
            disabled={locked}
          />
        )}
        {showGroups && (
          <GroupDialog
            triggerRef={createButton}
            defaultColor={automaticColor}
            disabled={locked}
            onCreated={showSongs}
          />
        )}
      </div>

      {showGroups &&
        (groups.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Add a group to start featuring songs.
          </p>
        ) : (
          <div
            className="rounded-xl border px-3 py-2 sm:px-5"
            aria-busy={moving || savingVisibility}
          >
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
                    onRemoved={() =>
                      requestAnimationFrame(() => createButton.current?.focus())
                    }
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
        ))}

      {active && (
        <div
          hidden={showGroups}
          className="space-y-5 rounded-xl border p-4 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0 flex-1 sm:max-w-sm">
              <NativeSelect
                ref={picker}
                aria-label="Choose a group"
                disabled={locked}
                value={active._id}
                onChange={(event) => setSelected(event.target.value)}
              >
                {groups.map((group) => (
                  <NativeSelectOption
                    key={group._id}
                    value={group._id}
                    detail={songCount(group)}
                  >
                    {group.name}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
            <span className="text-sm text-muted-foreground">
              {songCount(active)}
            </span>
          </div>
          <SongEditor
            key={active._id + ":" + active.name}
            group={active}
            busy={locked}
            setBusy={setSavingSong}
          />
        </div>
      )}
    </div>
  );
}
