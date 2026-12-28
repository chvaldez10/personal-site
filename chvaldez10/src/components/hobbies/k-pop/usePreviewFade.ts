import { useEffect, useRef, useState } from "react";

const fadeInMs = 350;
const fadeOutMs = 300;

type Fade = {
  direction: "in" | "out";
  frame: number;
  timer: number;
};

function cancelFade(fade: Fade | null) {
  if (!fade) return;
  cancelAnimationFrame(fade.frame);
  window.clearTimeout(fade.timer);
}

export function usePreviewFade(onFailure: () => void) {
  const audio = useRef<HTMLAudioElement>(null);
  const fade = useRef<Fade | null>(null);
  const playbackRequest = useRef(0);
  const [volume, setVolume] = useState(1);
  const targetVolume = useRef(1);

  useEffect(() => () => cancelFade(fade.current), []);

  function ramp(
    element: HTMLAudioElement,
    direction: Fade["direction"],
    onComplete?: () => void,
  ) {
    cancelFade(fade.current);
    const initial = element.volume;
    const started = performance.now();
    const duration = direction === "in" ? fadeInMs : fadeOutMs;
    const target = () => (direction === "in" ? targetVolume.current : 0);
    const pending: Fade = { direction, frame: 0, timer: 0 };
    fade.current = pending;

    function finish() {
      if (fade.current !== pending) return;
      cancelFade(pending);
      fade.current = null;
      if (audio.current !== element) return;
      element.volume = target();
      onComplete?.();
    }

    function update(now: number) {
      if (fade.current !== pending || audio.current !== element) return;
      const progress = Math.min(1, Math.max(0, (now - started) / duration));
      const eased = progress * progress * (3 - 2 * progress);
      const level = target();
      element.volume = Math.min(
        1,
        Math.max(0, initial + (level - initial) * eased),
      );
      if (progress < 1) pending.frame = requestAnimationFrame(update);
      else finish();
    }

    pending.frame = requestAnimationFrame(update);
    pending.timer = window.setTimeout(finish, duration + 50);
  }

  function pause(afterPause?: () => void) {
    const element = audio.current;
    playbackRequest.current++;
    cancelFade(fade.current);
    fade.current = null;
    if (!element || element.paused || element.volume === 0) {
      element?.pause();
      afterPause?.();
      return;
    }
    ramp(element, "out", () => {
      element.pause();
      afterPause?.();
    });
  }

  function toggle() {
    const element = audio.current;
    if (!element) return;
    if (!element.paused && fade.current?.direction !== "out") {
      pause();
      return;
    }

    const request = ++playbackRequest.current;
    cancelFade(fade.current);
    fade.current = null;
    if (!element.paused) {
      ramp(element, "in");
      return;
    }

    element.volume = 0;
    void element.play().then(
      () => {
        if (audio.current === element && request === playbackRequest.current) {
          ramp(element, "in");
        }
      },
      (error: unknown) => {
        if (audio.current !== element || request !== playbackRequest.current)
          return;
        if (error instanceof DOMException && error.name === "AbortError")
          return;
        onFailure();
      },
    );
  }

  function changeVolume(value: number) {
    targetVolume.current = value;
    setVolume(value);
    if (audio.current && !fade.current) audio.current.volume = value;
  }

  return { audio, toggle, pause, volume, changeVolume };
}
