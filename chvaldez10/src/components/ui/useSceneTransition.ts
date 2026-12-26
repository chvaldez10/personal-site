"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type RefObject,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { sectionScrollOffset } from "@/lib/sectionScroll";

export type Scene = {
  frame: RefObject<HTMLDivElement | null>;
  stopPanning: () => void;
  enterLink?: RefObject<HTMLAnchorElement | null>;
};

function showSection(destination: HTMLElement | null) {
  const target =
    destination ?? document.querySelector<HTMLElement>("main[data-public]");
  target?.focus({ preventScroll: true });
  window.scrollTo({
    top: destination
      ? window.scrollY +
        destination.getBoundingClientRect().top -
        sectionScrollOffset()
      : 0,
    behavior: "instant",
  });
}

export function useSceneTransition(
  entranceCurtain: RefObject<HTMLDivElement | null>,
) {
  const router = useRouter();
  const pathname = usePathname();
  const activeScene = useRef<Scene | null>(null);
  const entranceAnimations = useRef<Animation[]>([]);
  const routeReady = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    routeReady.current?.();
  }, [pathname]);

  const cancelEntrance = useCallback(() => {
    entranceAnimations.current
      .splice(0)
      .forEach((animation) => animation.cancel());
    routeReady.current?.();
  }, []);

  useEffect(() => {
    window.addEventListener("popstate", cancelEntrance);
    return () => {
      window.removeEventListener("popstate", cancelEntrance);
      cancelEntrance();
    };
  }, [cancelEntrance]);

  async function transitionToSection(
    event: { preventDefault: () => void },
    href: string,
  ) {
    const curtain = entranceCurtain.current;
    if (!curtain?.animate) return;
    const url = new URL(href, window.location.href);
    if (url.origin !== location.origin) return;
    const samePage = url.pathname === location.pathname;
    const targetId = url.hash.slice(1);
    const destination = targetId ? document.getElementById(targetId) : null;
    if (samePage && targetId && !destination) return;

    // If Next is already routing, let the new Link supersede that navigation.
    const routing = routeReady.current !== null;
    cancelEntrance();
    if (routing) return;

    event.preventDefault();
    const animations = entranceAnimations.current;
    const scene = activeScene.current;
    scene?.stopPanning();

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduce ? 340 : 500;
    const departure = curtain.animate(
      [{ opacity: 0 }, { opacity: 0, offset: 0.16 }, { opacity: 1 }],
      { duration, easing: "ease-in-out", fill: "both" },
    );
    animations.push(departure);
    let approach: Animation | undefined;
    if (
      scene?.frame.current &&
      scene.frame.current.getBoundingClientRect().bottom > sectionScrollOffset()
    ) {
      const { enterLink } = scene;
      const stage = scene.frame.current.getBoundingClientRect();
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
      approach = scene.frame.current.animate(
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
      if (!animations.includes(departure)) return;
      approach?.cancel();
      if (samePage) {
        if (url.href !== location.href)
          window.history.pushState(null, "", url.href);
        showSection(destination);
      } else {
        // Let Next handle route history and scrolling. Don't hold the screen
        // behind the curtain indefinitely on a slow or failed navigation.
        await new Promise<void>((resolve) => {
          const timeout = window.setTimeout(finish, 1500);
          function finish() {
            window.clearTimeout(timeout);
            routeReady.current = null;
            resolve();
          }
          routeReady.current = finish;
          router.push(href);
        });
        if (!animations.includes(departure)) return;
        if (location.pathname === url.pathname) {
          const target = targetId ? document.getElementById(targetId) : null;
          if (!targetId || target) showSection(target);
        }
      }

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
      if (animations.includes(departure)) cancelEntrance();
    }
  }
  const registerScene = useCallback((scene: Scene) => {
    activeScene.current = scene;
    return () => {
      if (activeScene.current === scene) activeScene.current = null;
    };
  }, []);
  const isTransitioning = useCallback(
    () => entranceAnimations.current.length > 0,
    [],
  );
  return { registerScene, isTransitioning, transitionToSection };
}
