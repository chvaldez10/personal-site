"use client";

import Image from "next/image";
import {
  lazy,
  Suspense,
  useCallback,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import {
  beginPan,
  handleSceneKey,
  movePan,
  type ScenePan,
} from "@/lib/scenePan";
import { CanvasBoundary, useWebGLPreview } from "@/components/ui/WebGLPreview";
import hero from "@/components/ui/scene-hero.module.css";
import { usePublicScene } from "@/components/layout/PublicNavigation";
import SceneLamp from "@/components/ui/SceneLamp";
import SceneViewControls from "@/components/ui/SceneViewControls";
import LookAround from "@/components/ui/LookAround";
import { cn } from "@/lib/utils";
import ArenaHeroCopy, { type ArenaHeroCopyProps } from "./ArenaHeroCopy";
import type { ArenaView } from "./ArenaCanvas";
import {
  arenaAspect,
  arenas,
  maxPortraitPan,
  type ArenaScene,
} from "./arena-config";
import styles from "./arena-hero.module.css";

const ArenaCanvas = lazy(() => import("./ArenaCanvas"));

type ArenaHeroProps = ArenaHeroCopyProps & {
  scene: ArenaScene;
  color?: string;
  previewEnabled?: boolean;
  scoreboard?: ReactNode;
};

export default function ArenaHero({
  scene,
  title,
  color,
  previewEnabled = true,
  destination,
  action,
  status,
  children,
  scoreboard,
}: ArenaHeroProps) {
  const { frame, nearby, shouldRender, ready, onReady, onFailure } =
    useWebGLPreview({ enabled: previewEnabled });
  const [effects, setEffects] = useState(true);
  const { src, alt, framing } = arenas[scene];
  const posterStyle: CSSProperties & Record<`--arena-${string}`, number> = {
    scale: 1 / framing.zoom,
    "--arena-photo-aspect": arenaAspect,
    "--arena-center-x": framing.x,
    "--arena-center-y": framing.y,
    "--arena-portrait-pan": framing.portraitPan,
    "--arena-max-pan": maxPortraitPan,
  };
  const hintId = useId();
  usePublicScene(frame, freezeView);
  const view = useRef<ArenaView>({ yaw: 0, pitch: 0 });
  const displayed = useRef<ArenaView>({ yaw: 0, pitch: 0 });
  const requestFrame = useRef<(() => void) | null>(null);
  const drag = useRef<ScenePan | null>(null);
  const onFrameRequest = useCallback((invalidate: (() => void) | null) => {
    requestFrame.current = invalidate;
  }, []);

  const advanceView = useCallback((delta: number) => {
    const angle = displayed.current;
    const { yaw, pitch } = view.current;
    const response = 1 - Math.exp(-32 * Math.min(delta, 0.05));
    angle.yaw += (yaw - angle.yaw) * response;
    angle.pitch += (pitch - angle.pitch) * response;
    if (Math.abs(angle.yaw - yaw) + Math.abs(angle.pitch - pitch) < 0.0001) {
      angle.yaw = yaw;
      angle.pitch = pitch;
    } else {
      requestFrame.current?.();
    }
    return angle;
  }, []);

  function turn(yaw: number, pitch = 0) {
    view.current.yaw = Math.max(-1, Math.min(1, view.current.yaw + yaw));
    view.current.pitch = Math.max(-1, Math.min(1, view.current.pitch + pitch));
    requestFrame.current?.();
  }

  function startDrag(event: PointerEvent<HTMLDivElement>, expanded = false) {
    if (!event.isPrimary || event.button !== 0) return;
    drag.current = beginPan(event, expanded);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || !drag.current) return;
    const delta = movePan(drag.current, event);
    if (delta) turn(-delta.dx / 170, delta.dy / 150);
  }

  function endDrag() {
    drag.current = null;
  }

  function freezeView() {
    endDrag();
    view.current = { ...displayed.current };
  }

  function reset() {
    endDrag();
    view.current = { yaw: 0, pitch: 0 };
    requestFrame.current?.();
  }

  function handleLookKeys(event: KeyboardEvent<HTMLElement>) {
    handleSceneKey(event, 0.5, turn, reset);
  }

  return (
    <header
      className={cn(
        hero.frame,
        styles.hero,
        scene === "octagon" && styles.octagon,
      )}
    >
      <div ref={frame} className={styles.stageViewport}>
        <Image
          src={src}
          alt={alt}
          fill
          unoptimized
          fetchPriority="high"
          loading="eager"
          className={styles.arena}
          style={posterStyle}
        />
        {previewEnabled && (
          <div
            aria-hidden="true"
            className={cn(styles.openingLight, ready && styles.openingComplete)}
          />
        )}
        {shouldRender && (
          <div
            aria-hidden="true"
            className={cn(styles.scene, ready && styles.sceneReady)}
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onLostPointerCapture={(event) => {
              if (event.target === event.currentTarget) endDrag();
            }}
          >
            <CanvasBoundary onFailure={onFailure}>
              <Suspense fallback={null}>
                <ArenaCanvas
                  scene={scene}
                  src={src}
                  framing={framing}
                  color={color}
                  advanceView={advanceView}
                  onFrameRequest={onFrameRequest}
                  effects={effects}
                  animate={ready && nearby && effects}
                  onReady={onReady}
                />
              </Suspense>
            </CanvasBoundary>
          </div>
        )}
      </div>

      {ready && (
        <SceneLamp
          title={effects ? "Turn off arena effects" : "Turn on arena effects"}
          pressed={effects}
          onClick={() => setEffects((active) => !active)}
        >
          <span className="sr-only">Effects</span>
        </SceneLamp>
      )}
      <ArenaHeroCopy
        title={title}
        destination={destination}
        action={action}
        status={status}
      >
        {children}
      </ArenaHeroCopy>

      <div className={styles.side}>
        {scoreboard}
        <fieldset
          className={cn(styles.controls, !ready && styles.controlsPending)}
          aria-describedby={hintId}
          disabled={!ready}
        >
          <legend className="sr-only">Arena controls</legend>
          <span id={hintId} className="sr-only">
            Use the arrow keys on a view button to look around.
          </span>
          <div>
            {ready && (
              <LookAround
                frame={frame}
                onKeyDown={handleLookKeys}
                drag={{
                  onPointerDown: (event) => startDrag(event, true),
                  onPointerMove: moveDrag,
                  onLostPointerCapture: endDrag,
                }}
                onTurn={(direction) => turn(direction * 0.5)}
                onReset={reset}
                onViewChange={freezeView}
              />
            )}
            <SceneViewControls
              disabled={!ready}
              onTurn={(direction) => turn(direction * 0.5)}
              onReset={reset}
              onKeyDown={handleLookKeys}
            />
          </div>
        </fieldset>
      </div>
    </header>
  );
}
