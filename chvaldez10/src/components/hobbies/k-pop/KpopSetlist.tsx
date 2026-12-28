import { ArrowUp, AudioLines, Check } from "lucide-react";
import { PublicLink } from "@/components/layout/PublicNavigation";
import { Button } from "@/components/ui/buttons/button";
import type { KpopGroup as Group } from "@/lib/kpop/album";
import styles from "./kpop-player.module.css";

type Track = Group["songs"][number];

export default function KpopSetlist({
  groups,
  activeGroup,
  activeTrackId,
  playing,
  onSelectGroup,
  onSelectTrack,
}: {
  groups: Group[];
  activeGroup: Group;
  activeTrackId: Track["trackId"];
  playing: boolean;
  onSelectGroup: (group: Group) => void;
  onSelectTrack: (track: Track) => void;
}) {
  return (
    <div className={styles.lineup}>
      <div className={styles.lineupHeading}>
        <h2 id="songs-heading">Setlist</h2>
        <PublicLink href="#now-playing" className={styles.playerLink}>
          Player <ArrowUp size={15} aria-hidden="true" />
        </PublicLink>
      </div>
      <fieldset className={styles.groups}>
        <legend className="sr-only">Groups</legend>
        {groups.map((group) => (
          <Button
            key={group._id}
            type="button"
            size="sm"
            variant="outline"
            aria-pressed={group._id === activeGroup._id}
            className={styles.group}
            onClick={() => onSelectGroup(group)}
          >
            {group.name}
          </Button>
        ))}
      </fieldset>
      <ol className={styles.tracks} aria-label={`Tracks by ${activeGroup.name}`}>
        {activeGroup.songs.map((track, index) => {
          const selected = track.trackId === activeTrackId;
          return (
            <li key={track.trackId}>
              <Button
                type="button"
                variant="ghost"
                aria-pressed={selected}
                className={styles.track}
                onClick={() => onSelectTrack(track)}
              >
                <span aria-hidden="true" className={styles.trackNumber}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 wrap-break-word">
                  <span className={styles.trackName}>{track.title}</span>
                  {track.album && (
                    <span className={styles.album}>{track.album}</span>
                  )}
                </span>
                {selected && (
                  <span className={styles.trackIcon} aria-hidden="true">
                    {playing ? <AudioLines /> : <Check />}
                  </span>
                )}
              </Button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
