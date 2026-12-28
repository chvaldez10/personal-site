"use client";

import {
  ChevronLeft,
  ChevronRight,
  Expand,
  RotateCcw,
  Shrink,
} from "lucide-react";
import {
  type PointerEvent,
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Button } from "@/components/ui/buttons/button";
import LookAround from "@/components/ui/LookAround";
import { beginPan, movePan, type ScenePan } from "@/lib/scenePan";
import { CanvasBoundary, useWebGLPreview } from "@/components/ui/WebGLPreview";
import { cn } from "@/lib/utils";
import type { AlbumPaint } from "@/lib/kpop/album";
import AlbumSleeve, { AlbumDisc } from "./AlbumSleeve";
import styles from "./kpop-player.module.css";

const DiscCanvas = lazy(() => import("./KpopDiscCanvas"));
const initialOrbit = { yaw: 0.05, pitch: 0.1 };
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToMotionPreference(change: () => void) {
  const media = matchMedia(reducedMotionQuery);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
}

function prefersReducedMotion() {
  return matchMedia(reducedMotionQuery).matches;
}

function initialMotionPreference() {
  return true;
}

export default function KpopRecordScene({
  name,
  logoUrl,
  color,
  palette,
  playing,
  recordEngaged,
  expanded,
  onToggleExpanded,
}: {
  name: string;
  logoUrl?: string;
  color: string;
  palette?: AlbumPaint;
  playing: boolean;
  recordEngaged: boolean;
  expanded: boolean;
  onToggleExpanded: () => void;
}) {
  const [logo, setLogo] = useState<HTMLImageElement>();
  const { frame, nearby, shouldRender, ready, failed, onReady, onFailure } =
    useWebGLPreview();
  const reduceMotion = useSyncExternalStore(
    subscribeToMotionPreference,
    prefersReducedMotion,
    initialMotionPreference,
  );
  const [orbit, setOrbit] = useState(initialOrbit);
  const nextOrbit = useRef(initialOrbit);
  const animationFrame = useRef<number | null>(null);
  const drag = useRef<ScenePan | null>(null);
  const loading = nearby && !ready && !failed;

  function rotate(yaw: number, pitch = 0) {
    const current = nextOrbit.current;
    nextOrbit.current = {
      yaw: current.yaw + yaw,
      pitch: Math.max(-0.62, Math.min(0.62, current.pitch + pitch)),
    };
    if (animationFrame.current !== null) return;
    animationFrame.current = requestAnimationFrame(() => {
      animationFrame.current = null;
      setOrbit(nextOrbit.current);
    });
  }

  function startDrag(event: PointerEvent<HTMLDivElement>, immersive = false) {
    if (!event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = beginPan(event, immersive);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    const delta = movePan(drag.current, event);
    if (delta) rotate(delta.dx * 0.012, delta.dy * 0.009);
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) drag.current = null;
  }

  function resetOrbit() {
    nextOrbit.current = initialOrbit;
    setOrbit(initialOrbit);
  }

  useEffect(
    () => () => {
      if (animationFrame.current !== null) {
        cancelAnimationFrame(animationFrame.current);
        animationFrame.current = null;
      }
    },
    [],
  );

  return (
    <div
      ref={frame}
      className={cn(styles.art, expanded && styles.expanded)}
      style={{ color }}
      data-playing={playing}
    >
      <div
        className={cn(styles.recordDisplay, ready && "invisible")}
        aria-hidden="true"
      >
        <div className={styles.sleeve}>
          <AlbumSleeve
            key={logoUrl}
            name={name}
            color={color}
            palette={palette}
            logoUrl={logoUrl}
            onLogoLoad={setLogo}
          />
        </div>
        <AlbumDisc className={styles.disc} palette={palette} />
      </div>
      {shouldRender && (
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-0 motion-safe:transition-opacity",
            styles.discCanvas,
            ready
              ? "cursor-grab opacity-100 active:cursor-grabbing"
              : "pointer-events-none opacity-0",
          )}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onLostPointerCapture={endDrag}
        >
          <CanvasBoundary onFailure={onFailure}>
            <Suspense fallback={null}>
              <DiscCanvas
                palette={palette}
                color={palette?.disc ?? color}
                name={name}
                logo={logo?.src === logoUrl ? logo : undefined}
                orbit={orbit}
                engaged={recordEngaged}
                inView={ready && nearby}
                reduceMotion={reduceMotion}
                onReady={onReady}
              />
            </Suspense>
          </CanvasBoundary>
        </div>
      )}

      {ready && (
        <div className={styles.sceneControls}>
          <Button
            type="button"
            size="icon"
            variant="outline"
            className={styles.sceneButton}
            aria-label="Rotate left"
            onClick={() => rotate(-0.38)}
          >
            <ChevronLeft aria-hidden="true" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="outline"
            className={styles.sceneButton}
            aria-label="Rotate right"
            onClick={() => rotate(0.38)}
          >
            <ChevronRight aria-hidden="true" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="outline"
            className={styles.sceneButton}
            aria-label="Recenter record"
            title="Recenter record"
            onClick={resetOrbit}
          >
            <RotateCcw aria-hidden="true" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="outline"
            className={cn(styles.sceneButton, styles.resize)}
            aria-label={expanded ? "Shrink 3D scene" : "Expand 3D scene"}
            onClick={onToggleExpanded}
          >
            {expanded ? (
              <Shrink aria-hidden="true" />
            ) : (
              <Expand aria-hidden="true" />
            )}
          </Button>
          <LookAround
            label="Expand 3D scene"
            drag={{
              onPointerDown: (event) => startDrag(event, true),
              onPointerMove: moveDrag,
              onLostPointerCapture: endDrag,
            }}
            onViewChange={() => {
              drag.current = null;
            }}
            onTurn={(direction) => rotate(direction * 0.38)}
            onReset={resetOrbit}
            onKeyDown={(event) => {
              switch (event.key) {
                case "ArrowLeft":
                  rotate(-0.38);
                  break;
                case "ArrowRight":
                  rotate(0.38);
                  break;
                case "ArrowUp":
                  rotate(0, -0.2);
                  break;
                case "ArrowDown":
                  rotate(0, 0.2);
                  break;
                case "Home":
                  resetOrbit();
                  break;
                default:
                  return;
              }
              event.preventDefault();
            }}
          />
        </div>
      )}
      <output className={styles.sceneHint}>
        {failed
          ? "Showing static album artwork."
          : loading
            ? "Loading record…"
            : ready
              ? "Drag to rotate"
              : ""}
      </output>
    </div>
  );
}
