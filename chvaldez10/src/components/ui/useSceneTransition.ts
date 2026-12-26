"use client";

import { useEffect, useRef, type MouseEvent, type RefObject } from "react";
import { sectionScrollOffset } from "@/lib/sectionScroll";

export function useSceneTransition(
  frame: RefObject<HTMLDivElement | null>,
  stopPanning: () => void,
  enterLink?: RefObject<HTMLAnchorElement | null>,
) {
  const entranceCurtain = useRef<HTMLDivElement>(null);
  const entranceAnimations = useRef<Animation[]>([]);

  useEffect(() => {
    const animations = entranceAnimations.current;
    function cancelEntrance() {
      animations.splice(0).forEach((animation) => animation.cancel());
    }

    window.addEventListener("popstate", cancelEntrance);
    return () => {
      window.removeEventListener("popstate", cancelEntrance);
      cancelEntrance();
    };
  }, []);

  async function transitionToSection(event: MouseEvent<HTMLAnchorElement>) {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    const { hash } = event.currentTarget;
    const destination = document.getElementById(hash.slice(1));
    const curtain = entranceCurtain.current;
    if (!destination || !curtain?.animate) return;

    event.preventDefault();
    const animations = entranceAnimations.current;
    if (animations.length) return;
    stopPanning();

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduce ? 340 : 500;
    const departure = curtain.animate(
      [{ opacity: 0 }, { opacity: 0, offset: 0.16 }, { opacity: 1 }],
      { duration, easing: "ease-in-out", fill: "both" },
    );
    animations.push(departure);
    curtain.dataset.active = "";

    let approach: Animation | undefined;
    if (frame.current) {
      const stage = frame.current.getBoundingClientRect();
      const gate = enterLink?.current;
      const entrance =
        gate && getComputedStyle(gate).position === "absolute"
          ? gate.getBoundingClientRect()
          : null;
      const originX = entrance
        ? entrance.left + entrance.width / 2 - stage.left
        : stage.width * 0.55;
      const originY = entrance
        ? entrance.top + entrance.height / 2 - stage.top
        : stage.height * 0.5;
      const transformOrigin = `${originX}px ${originY}px`;
      approach = frame.current.animate(
        [
          { transform: "scale(1)", transformOrigin },
          {
            transform: reduce ? "scale(1.02)" : "scale(1.12)",
            transformOrigin,
          },
        ],
        { duration, easing: "ease-in", fill: "both" },
      );
      animations.push(approach);
    }

    try {
      await departure.finished;
      approach?.cancel();
      if (window.location.hash !== hash)
        window.history.pushState(null, "", hash);
      destination.focus({ preventScroll: true });
      window.scrollTo({
        top:
          window.scrollY +
          destination.getBoundingClientRect().top -
          sectionScrollOffset(),
        behavior: "instant",
      });

      const arrival = curtain.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: reduce ? 200 : 320,
        easing: "ease-out",
        fill: "both",
      });
      animations.push(arrival);
      await arrival.finished;
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        throw error;
      }
    } finally {
      if (animations.includes(departure))
        animations.splice(0).forEach((animation) => animation.cancel());
      if (!animations.length) delete curtain.dataset.active;
    }
  }

  return { entranceCurtain, entranceAnimations, transitionToSection };
}
