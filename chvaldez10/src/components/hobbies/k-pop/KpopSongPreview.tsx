"use client";

import { Pause, Play, Volume2 } from "lucide-react";
import { useRef, useState, type RefObject } from "react";
import { Button } from "@/components/ui/buttons/button";
import styles from "./kpop-player.module.css";

export type PreviewStatus = "paused" | "loading" | "playing" | "unavailable";

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const remainder = Math.floor(seconds % 60);
  return `${minutes}:${String(remainder).padStart(2, "0")}`;
}

export default function KpopSongPreview({
  src,
  title,
  audioRef,
  unavailable,
  status,
  onToggle,
  volume,
  onVolumeChange,
  onPlaybackChange,
}: {
  src: string;
  title: string;
  audioRef: RefObject<HTMLAudioElement | null>;
  unavailable: boolean;
  status: PreviewStatus;
  onToggle: () => void;
  volume: number;
  onVolumeChange: (volume: number) => void;
  onPlaybackChange: (status: PreviewStatus) => void;
}) {
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const lastSecond = useRef(0);
  const active = status === "playing" || status === "loading";

  if (unavailable) {
    return (
      <output className="block text-sm text-gray-600">
        Preview unavailable.
      </output>
    );
  }

  return (
    <div className={styles.audioControls}>
      {/* oxlint-disable-next-line jsx-a11y/media-has-caption -- This is an audio-only music preview. */}
      <audio
        ref={audioRef}
        preload="none"
        src={src}
        onPlay={() => onPlaybackChange("loading")}
        onPlaying={() => onPlaybackChange("playing")}
        onPause={() => onPlaybackChange("paused")}
        onEnded={() => onPlaybackChange("paused")}
        onWaiting={(event) => {
          if (!event.currentTarget.paused) onPlaybackChange("loading");
        }}
        onDurationChange={(event) => {
          const length = event.currentTarget.duration;
          setDuration(Number.isFinite(length) ? length : 0);
        }}
        onTimeUpdate={(event) => {
          const second = Math.floor(event.currentTarget.currentTime);
          if (second !== lastSecond.current) {
            lastSecond.current = second;
            setPosition(second);
          }
        }}
        onError={() => onPlaybackChange("unavailable")}
      />
      <Button
        type="button"
        size="icon"
        className={styles.previewButton}
        aria-label={active ? `Pause ${title}` : `Play ${title}`}
        onClick={onToggle}
      >
        {active ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
      </Button>
      <div className={styles.audioProgress}>
        <input
          type="range"
          aria-label="Seek preview"
          min={0}
          max={duration || 1}
          step={0.1}
          value={Math.min(position, duration)}
          disabled={!duration}
          onChange={(event) => {
            if (!audioRef.current) return;
            const time = event.currentTarget.valueAsNumber;
            audioRef.current.currentTime = time;
            setPosition(time);
          }}
        />
        <span aria-hidden="true">
          {formatTime(position)} / {formatTime(duration)}
        </span>
      </div>
      <div className={styles.audioVolume}>
        <Volume2 aria-hidden="true" size={16} />
        <input
          type="range"
          aria-label="Preview volume"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={(event) =>
            onVolumeChange(event.currentTarget.valueAsNumber)
          }
        />
      </div>
    </div>
  );
}
