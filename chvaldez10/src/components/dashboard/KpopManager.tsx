"use client";

import { toast } from "sonner";
import { ArrowDownUp } from "lucide-react";
import { useRef, useState, type SubmitEvent } from "react";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { ConvexError } from "convex/values";
import { api } from "@convex/_generated/api";
import type { Doc } from "@convex/_generated/dataModel";
import { searchItunes } from "@/actions/searchItunes";
import OrderList from "./k-pop/OrderList";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import EditorToggle from "./EditorToggle";
import { Button } from "@/components/ui/buttons/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { ItunesTrack } from "@/lib/itunes/track";
import { dashboardCardClass } from "./formStyles";
import DashboardField from "./DashboardField";
import DashboardSessionStatus from "./DashboardSessionStatus";

type Group = Pick<Doc<"kpopGroups">, "_id" | "name" | "songs">;

function songCount(group: Group) {
  return `${group.songs.length} ${group.songs.length === 1 ? "song" : "songs"}`;
}

function actionError(error: unknown, fallback: string) {
  return error instanceof ConvexError && typeof error.data === "string"
    ? error.data
    : fallback;
}

function GroupCard({
  group,
  busy,
  setBusy,
}: {
  group: Group;
  busy: boolean;
  setBusy: (pending: boolean) => void;
}) {
  const saveGroup = useMutation(api.kpop.saveGroup);
  const removeGroup = useMutation(api.kpop.removeGroup);
  const addSong = useMutation(api.kpop.addSong);
  const moveSong = useMutation(api.kpop.moveSong);
  const removeSong = useMutation(api.kpop.removeSong);
  const [editing, setEditing] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const request = useRef(0);
  const [title, setTitle] = useState("");
  const [adding, setAdding] = useState<number | null>(null);
  const [searchError, setSearchError] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<ItunesTrack[] | null>(null);
  const [error, setError] = useState("");

  const [orderStatus, setOrderStatus] = useState("");
  const ids = group.songs.map(({ trackId }) => trackId);

  function reorder(trackId: number, targetId: number) {
    if (busy || searching) return;
    const from = ids.indexOf(trackId);
    const to = ids.indexOf(targetId);
    if (from < 0 || to < 0 || from === to) return;
    void update(async () => {
      setOrderStatus("Saving song order…");
      await moveSong({
        id: group._id,
        trackId,
        targetId,
        placement: from < to ? "after" : "before",
      });
      setOrderStatus("Song order saved.");
    }, "Could not save the song order. Please try again.");
  }

  async function update(operation: () => Promise<unknown>, fallback: string) {
    setOrderStatus("");
    setBusy(true);
    setError("");
    try {
      await operation();
    } catch (cause) {
      setOrderStatus("");
      setError(actionError(cause, fallback));
    } finally {
      setBusy(false);
    }
  }

  function changeSearch(value: string) {
    request.current++;
    setTitle(value);
    setSearchError("");
    setResults(null);
    setSearching(false);
  }

  function clearSearch() {
    changeSearch("");
    input.current?.focus();
  }

  async function chooseSong(song: ItunesTrack) {
    if (busy || searching) return;
    setAdding(song.trackId);
    setBusy(true);
    setError("");
    setSearchError("");
    try {
      await addSong({ id: group._id, song });
      clearSearch();
      toast.success(`Added ${song.title} to ${group.name}.`);
    } catch (cause) {
      const message = actionError(
        cause,
        "Could not add the song. Please try again.",
      );
      setSearchError(message);
      toast.error(message);
    } finally {
      setAdding(null);
      setBusy(false);
    }
  }

  async function findSongs(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || searching || !title.trim()) return;
    const current = ++request.current;
    setSearching(true);
    setSearchError("");
    setError("");
    setResults(null);
    try {
      const result = await searchItunes(`${group.name} ${title.trim()}`);
      if (current !== request.current) return;
      if ("error" in result) setSearchError(result.error);
      else setResults(result.tracks);
    } catch {
      if (current !== request.current) return;
      setSearchError("iTunes search is unavailable. Please try again.");
    } finally {
      if (current === request.current) setSearching(false);
    }
  }

  return (
    <Card className={dashboardCardClass}>
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 space-y-0">
        <h2 className="min-w-0 wrap-break-word text-xl font-semibold">
          {group.name}{" "}
          <span className="ml-1 text-sm font-normal text-muted-foreground">
            {songCount(group)}
          </span>
        </h2>
        <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:*:min-w-[var(--button-min-width)]">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy || searching}
            onClick={() => setEditing(!editing)}
          >
            {editing ? "Cancel rename" : "Rename"}
          </Button>
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={busy || searching}
            onClick={() => {
              if (
                window.confirm(
                  `Remove ${group.name} and all of its songs from the K-pop page?`,
                )
              ) {
                void update(
                  () => removeGroup({ id: group._id }),
                  "Could not remove the group.",
                );
              }
            }}
          >
            Remove group
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-5" aria-busy={busy || searching}>
        {editing && (
          <form
            className="grid items-end gap-2 sm:grid-cols-[1fr_auto]"
            onSubmit={(event) => {
              event.preventDefault();
              const name = String(
                new FormData(event.currentTarget).get("name") ?? "",
              );
              void update(async () => {
                await saveGroup({ id: group._id, name });
                setEditing(false);
                changeSearch("");
                toast.success("Group renamed.");
              }, "Could not rename the group.");
            }}
          >
            <DashboardField
              label="Group name"
              name="name"
              defaultValue={group.name}
              maxLength={100}
              required
              disabled={busy || searching}
            />
            <Button type="submit" disabled={busy || searching}>
              Save name
            </Button>
          </form>
        )}
        {group.songs.length === 0 ? (
          <p className="text-sm text-gray-600">No songs added yet.</p>
        ) : (
          <>
            <OrderList
              items={group.songs}
              itemId={(song) => song.trackId}
              name={(song) => song.title}
              label={`Saved songs for ${group.name}`}
              onMove={reorder}
              disabled={busy || searching}
            >
              {(song) => (
                <>
                  <div className="min-w-0 flex-1 wrap-anywhere">
                    <p className="font-medium">{song.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {[song.artist, song.album].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busy || searching}
                    aria-label={`Remove ${song.title}`}
                    onClick={() => {
                      if (
                        !window.confirm(
                          `Remove ${song.title} from ${group.name}?`,
                        )
                      )
                        return;
                      void update(async () => {
                        await removeSong({
                          id: group._id,
                          trackId: song.trackId,
                        });
                        toast.success("Song removed.");
                      }, "Could not remove the song.");
                    }}
                  >
                    Remove
                  </Button>
                </>
              )}
            </OrderList>
            <output className="sr-only">{orderStatus}</output>
          </>
        )}
        <form
          onSubmit={findSongs}
          className="grid items-end gap-2 sm:grid-cols-[1fr_auto]"
        >
          <DashboardField
            onKeyDown={(event) => {
              if (
                event.key === "Escape" &&
                !busy &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault();
                clearSearch();
              }
            }}
            ref={input}
            value={title}
            onChange={(event) => changeSearch(event.target.value)}
            clear={
              title
                ? {
                    label: `Clear song search for ${group.name}`,
                    onClick: clearSearch,
                  }
                : undefined
            }
            label={`Find a song for ${group.name}`}
            name="song"
            placeholder="Song title"
            maxLength={99}
            required
            readOnly={busy}
          />
          <Button
            type="submit"
            variant="outline"
            disabled={busy || searching || !title.trim()}
          >
            {searching ? "Searching…" : "Search iTunes"}
          </Button>
        </form>
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        {searchError && (
          <p role="alert" className="text-sm text-red-700">
            {searchError}
          </p>
        )}
        {results?.length === 0 && (
          <output className="block text-sm text-gray-600">
            No songs with previews found. Try another title.
          </output>
        )}
        {results && results.length > 0 && (
          <ul
            aria-label="iTunes search results"
            className="divide-y divide-orange-100 rounded-lg border border-orange-100 px-3"
          >
            {results.map((song) => {
              const added = group.songs.some(
                ({ trackId }) => trackId === song.trackId,
              );
              return (
                <li
                  key={song.trackId}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0 wrap-break-word">
                    <p className="font-medium">{song.title}</p>
                    <p className="text-sm text-gray-600">
                      {[song.artist, song.album].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    disabled={added || busy || searching}
                    aria-label={`${added ? "Added" : "Add"} ${song.title}`}
                    onClick={() => void chooseSong(song)}
                  >
                    {adding === song.trackId
                      ? "Adding…"
                      : added
                        ? "Added"
                        : "Add"}
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

export default function KpopManager() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const [selected, setSelected] = useState("");
  const [savingGroup, setSavingGroup] = useState(false);
  const [ordering, setOrdering] = useState(false);
  const [moving, setMoving] = useState(false);
  const [orderError, setOrderError] = useState("");
  const moveGroup = useMutation(api.kpop.moveGroup);
  const [addingGroup, setAddingGroup] = useState(false);
  const groups = useQuery(api.kpop.listGroups, isAuthenticated ? {} : "skip");
  const saveGroup = useMutation(api.kpop.saveGroup);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function addGroup(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const name = String(new FormData(form).get("name") ?? "");
    setBusy(true);
    setError("");
    try {
      const id = await saveGroup({ name });
      setSelected(id);
      setAddingGroup(false);
      form.reset();
      toast.success("Group added.");
    } catch (cause) {
      setError(actionError(cause, "Could not add the group."));
    } finally {
      setBusy(false);
    }
  }

  const active = groups?.find((group) => group._id === selected) ?? groups?.[0];
  if (active && active._id !== selected) setSelected(active._id);

  if (isLoading || !isAuthenticated)
    return <DashboardSessionStatus loading={isLoading} />;

  const locked = busy || savingGroup || moving;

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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        {active && (
          <div className="min-w-0 flex-[1_1_14rem] sm:max-w-sm">
            <NativeSelect
              aria-label="Choose a group"
              disabled={locked}
              value={active._id}
              onChange={(event) => setSelected(event.target.value)}
            >
              {groups?.map((group) => (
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
        )}
        {groups && groups.length > 1 && (
          <Button
            type="button"
            variant="outline"
            aria-expanded={ordering}
            aria-controls="group-order"
            disabled={locked}
            onClick={() => {
              setOrdering(!ordering);
              setAddingGroup(false);
              setOrderError("");
            }}
          >
            <ArrowDownUp aria-hidden="true" />
            {ordering ? "Done" : "Reorder groups"}
          </Button>
        )}
        <EditorToggle
          label="New group"
          controls="group-form"
          open={addingGroup}
          disabled={locked}
          onToggle={() => {
            setAddingGroup(!addingGroup);
            setOrdering(false);
          }}
        />
      </div>
      <div id="group-order" hidden={!ordering || !groups || groups.length < 2}>
        {ordering && groups && groups.length > 1 && (
          <div className="rounded-xl border px-4 py-2" aria-busy={moving}>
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
                  <span className="min-w-0 flex-1 wrap-anywhere font-medium">
                    {group.name}
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {group.songs.length
                      ? songCount(group)
                      : "Hidden until you add a song"}
                  </span>
                </>
              )}
            </OrderList>
            {orderError && (
              <p role="alert" className="py-2 text-sm text-red-700">
                {orderError}
              </p>
            )}
          </div>
        )}
      </div>
      <Card
        id="group-form"
        hidden={!addingGroup}
        className={dashboardCardClass}
      >
        <CardContent className="pt-6">
          <form
            onSubmit={addGroup}
            className="grid items-end gap-2 sm:grid-cols-[1fr_auto]"
            aria-busy={busy}
          >
            <DashboardField
              label="New group name"
              name="name"
              placeholder="e.g. ILLIT"
              maxLength={100}
              required
              disabled={locked}
            />
            <Button type="submit" disabled={locked}>
              {busy ? "Adding…" : "Add group"}
            </Button>
          </form>
          {error && (
            <p role="alert" className="mt-3 text-sm text-red-700">
              {error}
            </p>
          )}
        </CardContent>
      </Card>
      {groups === undefined && (
        <output className="block text-sm text-gray-600">Loading groups…</output>
      )}
      {groups?.length === 0 && (
        <p className="text-sm text-gray-600">
          Add a group to start featuring songs.
        </p>
      )}
      {active && (
        <GroupCard
          key={active._id}
          group={active}
          busy={locked}
          setBusy={setSavingGroup}
        />
      )}
    </div>
  );
}
