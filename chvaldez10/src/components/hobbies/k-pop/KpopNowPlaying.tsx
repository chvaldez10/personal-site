import Image from "next/image";
import { AudioLines } from "lucide-react";
import type { ReactNode } from "react";
import type { KpopGroup } from "@/lib/kpop/album";
import styles from "./kpop-player.module.css";

export default function KpopNowPlaying({
  song,
  playing,
  storeUrl,
  children,
}: {
  song: KpopGroup["songs"][number];
  playing: boolean;
  storeUrl: string | null;
  children: ReactNode;
}) {
  return (
    <div id="now-playing" tabIndex={-1} className={styles.nowPlaying}>
      <div aria-live="polite" aria-atomic="true" className="min-w-0">
        <p className={styles.playbackLabel}>
          <AudioLines size={16} aria-hidden="true" />
          {playing ? "Playing preview" : "Selected track"}
        </p>
        <h3 className={styles.trackTitle}>{song.title}</h3>
        <p className={styles.trackArtist}>
          {[song.artist, song.album].filter(Boolean).join(" · ")}
        </p>
      </div>
      {storeUrl && (
        <div className={styles.preview}>
          {children}
          <div className={styles.attribution}>
            <a
              href={storeUrl}
              className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-800"
            >
              <Image
                src="/images/itunes-store-badge.svg"
                width={140}
                height={41}
                alt={`Get ${song.title} on the iTunes Store`}
                unoptimized
              />
            </a>
            <p>Preview provided courtesy of iTunes.</p>
          </div>
        </div>
      )}
    </div>
  );
}
