"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import {
  albumPaint,
  defaultAlbumColor,
  type KpopGroup as Group,
} from "@/lib/kpop/album";
import { itunesPreviewUrl, itunesStoreUrl } from "@/lib/itunes/track";
import KpopNowPlaying from "./KpopNowPlaying";
import KpopRecordScene from "./KpopRecordScene";
import KpopSetlist from "./KpopSetlist";
import KpopSongPreview, { type PreviewStatus } from "./KpopSongPreview";
import KpopStage from "./KpopStage";
import concertStyles from "./kpop-concert.module.css";
import styles from "./kpop-player.module.css";

type Track = Group["songs"][number];

function Concert({
  stage,
  children,
}: {
  stage: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={concertStyles.page}>
      {stage}
      <section
        id="songs"
        aria-labelledby="songs-heading"
        tabIndex={-1}
        className={concertStyles.setlist}
      >
        {children}
      </section>
    </div>
  );
}

export default function KpopPlayer({
  groups,
  unavailable,
}: {
  groups: Group[];
  unavailable: boolean;
}) {
  if (groups.length > 0) return <ConcertPlayer groups={groups} />;

  return (
    <Concert stage={<KpopStage />}>
      <div className={concertStyles.empty}>
        <h2 id="songs-heading">Setlist</h2>
        <p className="text-sm text-gray-700">
          {unavailable
            ? "Song previews are temporarily unavailable."
            : "Songs I want to highlight will live here."}
        </p>
      </div>
    </Concert>
  );
}

function ConcertPlayer({ groups }: { groups: Group[] }) {
  const [selection, setSelection] = useState({
    groupId: groups[0]._id,
    trackId: groups[0].songs[0].trackId,
  });
  const [playback, setPlayback] = useState<{
    key: string;
    status: PreviewStatus;
  } | null>(null);
  const [expanded, setExpanded] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);

  const activeGroup =
    groups.find(({ _id }) => _id === selection.groupId) ?? groups[0];
  const song =
    activeGroup.songs.find(({ trackId }) => trackId === selection.trackId) ??
    activeGroup.songs[0];
  const palette = useMemo(
    () =>
      activeGroup.albumPalette
        ? albumPaint(activeGroup.albumPalette)
        : undefined,
    [activeGroup.albumPalette],
  );
  const color =
    palette?.base ??
    activeGroup.albumColor ??
    defaultAlbumColor(groups.indexOf(activeGroup));
  const storeUrl = itunesStoreUrl(song.storeUrl, song.trackId);
  const previewUrl = itunesPreviewUrl(song.previewUrl);
  const playerKey = `${activeGroup._id}-${song.trackId}-${song.previewUrl}`;
  const status = playback?.key === playerKey ? playback.status : "paused";
  const previewStatus = previewUrl ? status : "unavailable";
  const playing = previewStatus === "playing";

  function togglePreview() {
    const element = audio.current;
    if (!element) return;
    if (!element.paused) {
      element.pause();
      return;
    }
    void element.play().catch((error: unknown) => {
      if (audio.current !== element) return;
      if (error instanceof DOMException && error.name === "AbortError") return;
      setPlayback({ key: playerKey, status: "unavailable" });
    });
  }

  function selectGroup(group: Group) {
    if (group._id !== activeGroup._id) selectTrack(group, group.songs[0]);
  }

  function selectTrack(group: Group, track: Track) {
    if (group._id === activeGroup._id && track.trackId === song.trackId) return;
    setPlayback(null);
    setSelection({ groupId: group._id, trackId: track.trackId });
  }

  return (
    <Concert
      stage={
        <KpopStage
          color={color}
          playback={
            storeUrl
              ? {
                  title: song.title,
                  status: previewStatus,
                  onToggle: togglePreview,
                }
              : undefined
          }
        />
      }
    >
      <div className={styles.player} data-expanded={expanded}>
        <div className="min-w-0">
          <KpopRecordScene
            name={activeGroup.name}
            palette={palette}
            logoUrl={activeGroup.logoUrl}
            color={color}
            playing={playing}
            expanded={expanded}
            onToggleExpanded={() => setExpanded((current) => !current)}
          />
          <KpopNowPlaying song={song} playing={playing} storeUrl={storeUrl}>
            {previewUrl ? (
              <KpopSongPreview
                key={playerKey}
                src={previewUrl}
                title={song.title}
                audioRef={audio}
                unavailable={previewStatus === "unavailable"}
                onPlaybackChange={(status) =>
                  setPlayback({ key: playerKey, status })
                }
              />
            ) : (
              <p className="text-sm text-gray-600">Preview unavailable.</p>
            )}
          </KpopNowPlaying>
        </div>

        <KpopSetlist
          groups={groups}
          activeGroup={activeGroup}
          activeTrackId={song.trackId}
          playing={playing}
          onSelectGroup={selectGroup}
          onSelectTrack={(track) => selectTrack(activeGroup, track)}
        />
      </div>
    </Concert>
  );
}
