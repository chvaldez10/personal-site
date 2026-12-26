"use client";

import Link from "next/link";
import {
  createContext,
  useContext,
  useRef,
  useLayoutEffect,
  type ComponentProps,
  type ReactNode,
} from "react";
import {
  useSceneTransition,
  type Scene,
} from "@/components/ui/useSceneTransition";
import styles from "@/components/ui/scene-hero.module.css";

const Navigation = createContext<ReturnType<typeof useSceneTransition> | null>(
  null,
);

export function PublicNavigation({ children }: { children: ReactNode }) {
  const curtain = useRef<HTMLDivElement>(null);
  const navigation = useSceneTransition(curtain);
  return (
    <Navigation.Provider value={navigation}>
      {children}
      <div
        ref={curtain}
        className={styles.entranceCurtain}
        aria-hidden="true"
      />
    </Navigation.Provider>
  );
}

export function usePublicScene(
  frame: Scene["frame"],
  stopPanning: Scene["stopPanning"],
  enterLink?: Scene["enterLink"],
) {
  const navigation = useContext(Navigation);
  if (!navigation) throw new Error("Public scenes require PublicNavigation.");
  const { registerScene, isTransitioning } = navigation;
  useLayoutEffect(
    () => registerScene({ frame, stopPanning, enterLink }),
    [registerScene, frame, stopPanning, enterLink],
  );
  return isTransitioning;
}

type PublicLinkProps = Omit<
  ComponentProps<typeof Link>,
  "href" | "onNavigate"
> & { href: string };
export function PublicLink({ href, ...props }: PublicLinkProps) {
  const navigation = useContext(Navigation);
  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => navigation?.transitionToSection(event, href)}
    />
  );
}
