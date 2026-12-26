import { useRef, useState, type SubmitEvent } from "react";
import { useMutation } from "convex/react";
import { toast } from "sonner";
import { api } from "@convex/_generated/api";
import { searchItunes } from "@/actions/searchItunes";
import { Button } from "@/components/ui/buttons/button";
import type { ItunesTrack } from "@/lib/itunes/track";
import DashboardField from "../DashboardField";
import OrderList from "./OrderList";
import { actionError, type Group } from "./groups";

export default function SongEditor({
  group,
  busy,
  setBusy,
}: {
  group: Group;
  busy: boolean;
  setBusy: (pending: boolean) => void;
}) {
  const addSong = useMutation(api.kpop.addSong);
  const moveSong = useMutation(api.kpop.moveSong);
  const removeSong = useMutation(api.kpop.removeSong);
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
    <div className="space-y-5" aria-busy={busy || searching}>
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
    </div>
  );
}
