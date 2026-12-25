"use client";

import { useTheme } from "next-themes";
import Image from "next/image";
import {
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  ChevronsUp,
  RotateCcw,
} from "lucide-react";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import { Button } from "@/components/ui/buttons/button";
import { beginPan, movePan, type ScenePan } from "@/lib/scenePan";
import { CanvasBoundary, useWebGLPreview } from "@/components/ui/WebGLPreview";
import hero from "@/components/ui/scene-hero.module.css";
import LookAround from "@/components/ui/LookAround";
import EventDetails from "./EventDetails";
import styles from "./check-in.module.css";
import still from "./entrance-still.json";
import {
  entranceStepDuration,
  floorArrows,
  scanDuration,
  venueImage,
  type ScanState,
  type VenueCamera,
} from "./scenario";

const CheckInCanvas = lazy(() => import("./CheckInCanvas"));
const lookStep = 0.12;
const maxPanLead = 0.14;
const panResponse = 13;
const panSpeed = 0.6;

const viewActions = [
  { label: "Look left", Icon: ChevronLeft, direction: -1 },
  { label: "Reset view", Icon: RotateCcw, direction: 0 },
  { label: "Look right", Icon: ChevronRight, direction: 1 },
] as const;

function clampLook(angle: number, displayed: number) {
  return Math.max(
    -1,
    displayed - maxPanLead,
    Math.min(1, displayed + maxPanLead, angle),
  );
}

function easeView(current: number, target: number, delta: number) {
  const remaining = target - current;
  if (Math.abs(remaining) < 0.0005) return target;
  const movement = remaining * (1 - Math.exp(-panResponse * delta));
  const limit = panSpeed * delta;
  return current + Math.max(-limit, Math.min(limit, movement));
}

function EntranceLamp() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={styles.lamp}
      title="Change site lighting"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <span className="sr-only dark:hidden">Switch to dark mode</span>
      <span className="sr-only hidden dark:block">Switch to light mode</span>
      <svg viewBox="0 0 36 44" aria-hidden="true">
        <path d="M14 1h8v10h-8z" fill="#433334" stroke="#ae8c78" />
        <path d="M14 4h8m-8 3h8" stroke="#1b1316" />
        <path
          d="M14 11C14 16 7 17 7 25a11 11 0 0 0 22 0c0-8-7-9-7-14Z"
          fill="currentColor"
          fillOpacity="0.32"
          stroke="currentColor"
        />
        <path
          d="m15 13 1 13 2-3 2 3 1-13M11 23q0-2 2-4"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1.6"
        />
      </svg>
    </Button>
  );
}

export default function CheckInPreview({
  intro,
  actions,
}: {
  intro: ReactNode;
  actions: ReactNode;
}) {
  const [scanState, setScanState] = useState<ScanState>("ready");
  const [entranceStep, setEntranceStep] = useState(0);
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const viewAngles = useRef<VenueCamera>({
    target: { x: 0, y: 0 },
    displayed: { x: 0, y: 0 },
  });
  const canvasLayer = useRef<HTMLDivElement>(null);
  const resetFade = useRef<Animation | null>(null);
  const scanButton = useRef<HTMLButtonElement>(null);
  const enterLink = useRef<HTMLAnchorElement>(null);
  const entryTrack = useRef<HTMLDivElement>(null);
  const entranceCurtain = useRef<HTMLDivElement>(null);
  const entranceAnimations = useRef<Animation[]>([]);
  const restoreScanFocus = useRef(false);
  const drag = useRef<(ScenePan & { scale: number }) | null>(null);
  const { frame, nearby, shouldRender, ready, failed, onReady, onFailure } =
    useWebGLPreview({ rootMargin: "-81px 0px 0px" });

  const scanned = scanState === "admitted";
  const visibleFloorArrows = Math.min(entranceStep, floorArrows.length);
  const entranceOpen = scanned && entranceStep > floorArrows.length;
  const showFallbackLights = !ready && (failed || contextLost || imageFailed);

  const advanceView = useCallback((delta: number) => {
    const { target, displayed } = viewAngles.current;
    displayed.x = easeView(displayed.x, target.x, delta);
    displayed.y = easeView(displayed.y, target.y, delta);
    return displayed;
  }, []);

  const centerView = useCallback(() => {
    drag.current = null;
    const { displayed, target } = viewAngles.current;
    displayed.x = target.x = 0;
    displayed.y = target.y = 0;
  }, []);

  const freezeView = useCallback(() => {
    drag.current = null;
    stopPanning();
  }, []);

  const reportFrame = useCallback(
    (usable: boolean) => {
      if (!usable) {
        freezeView();
        entryTrack.current?.parentElement?.removeAttribute("data-offscreen");
      }
      onReady(usable);
      setContextLost(!usable);
    },
    [freezeView, onReady],
  );

  useEffect(() => {
    if (entranceOpen) {
      const link = enterLink.current;
      const active = document.activeElement;
      if (
        link &&
        !entranceAnimations.current.length &&
        (active === document.body || link.closest("section")?.contains(active))
      ) {
        link.focus({ preventScroll: true });
      }
    } else if (restoreScanFocus.current) {
      restoreScanFocus.current = false;
      scanButton.current?.focus({ preventScroll: true });
    }
  }, [entranceOpen, scanState]);

  useEffect(() => {
    if (scanState !== "scanning") return;
    const timer = window.setTimeout(() => {
      setScanState("admitted");
      setEntranceStep(1);
    }, scanDuration);
    return () => window.clearTimeout(timer);
  }, [scanState]);

  useEffect(() => {
    if (!scanned || entranceOpen) return;
    const timer = window.setTimeout(
      () => setEntranceStep(entranceStep + 1),
      entranceStepDuration,
    );
    return () => window.clearTimeout(timer);
  }, [entranceOpen, entranceStep, scanned]);

  useEffect(() => {
    const animations = entranceAnimations.current;
    function cancelEntrance() {
      animations.splice(0).forEach((animation) => animation.cancel());
    }

    window.addEventListener("popstate", cancelEntrance);
    return () => {
      window.removeEventListener("popstate", cancelEntrance);
      cancelEntrance();
      resetFade.current?.cancel();
    };
  }, []);

  function usePhoto(event: SyntheticEvent<HTMLImageElement>) {
    const element = event.currentTarget;
    if (!element.naturalWidth) return;
    setPhoto(element);
    setImageFailed(false);
  }

  function scanTicket() {
    setScanState((state) => (state === "ready" ? "scanning" : state));
  }

  function toggleScan() {
    if (!scanned) {
      scanTicket();
      return;
    }
    if (entranceAnimations.current.length) return;
    restoreScanFocus.current = true;
    setEntranceStep(0);
    setScanState("ready");
    resetView();
  }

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

    let approach: Animation | undefined;
    if (frame.current) {
      const stage = frame.current.getBoundingClientRect();
      const gate = enterLink.current;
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
      const scrollPadding = Number.parseFloat(
        getComputedStyle(document.documentElement).scrollPaddingTop,
      );
      window.scrollTo({
        top:
          window.scrollY +
          destination.getBoundingClientRect().top -
          (scrollPadding || 0),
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
      animations.splice(0).forEach((animation) => animation.cancel());
    }
  }

  function stopPanning() {
    const { target, displayed } = viewAngles.current;
    target.x = displayed.x;
    target.y = displayed.y;
  }

  async function resetView() {
    if (resetFade.current) return;
    stopPanning();
    const { displayed } = viewAngles.current;
    const layer = canvasLayer.current;

    if (!ready || !layer?.animate || (!displayed.x && !displayed.y)) {
      centerView();
      return;
    }

    // The still photo behind the canvas already shows the centered entrance.
    const fadeOut = layer.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 120,
      easing: "ease-out",
      fill: "both",
    });
    resetFade.current = fadeOut;
    try {
      await fadeOut.finished;
      centerView();
      const fadeIn = layer.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 160,
        easing: "ease-in-out",
        fill: "both",
      });
      resetFade.current = fadeIn;
      fadeOut.cancel();
      await fadeIn.finished;
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        throw error;
      }
    } finally {
      resetFade.current?.cancel();
      resetFade.current = null;
    }
  }

  function resetAfterTouch(event: PointerEvent<HTMLButtonElement>) {
    if (
      event.pointerType === "touch" &&
      event.currentTarget.contains(
        document.elementFromPoint(event.clientX, event.clientY),
      )
    ) {
      resetView();
    }
  }

  function look(x: number, y = 0) {
    if (resetFade.current || entranceAnimations.current.length) return;
    const { target, displayed } = viewAngles.current;
    target.x = clampLook(target.x + x, displayed.x);
    target.y = clampLook(target.y + y, displayed.y);
  }

  function useKeys(event: KeyboardEvent<HTMLElement>) {
    if (!ready) return;
    switch (event.key) {
      case "ArrowLeft":
        look(-lookStep);
        break;
      case "ArrowRight":
        look(lookStep);
        break;
      case "ArrowUp":
        look(0, lookStep);
        break;
      case "ArrowDown":
        look(0, -lookStep);
        break;
      case "Home":
        resetView();
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  function startDrag(event: PointerEvent<HTMLDivElement>, expanded = false) {
    if (!ready || resetFade.current || !event.isPrimary || event.button !== 0)
      return;
    const { clientWidth, clientHeight } = frame.current ?? event.currentTarget;
    const scale = 0.85 / Math.max(1, Math.min(clientWidth, clientHeight));
    drag.current = { ...beginPan(event, expanded, 5), scale };
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const pointer = drag.current;
    if (!ready || pointer?.id !== event.pointerId) return;
    const delta = movePan(pointer, event);
    if (!delta) return;
    if (delta.first) stopPanning();
    look(-delta.dx * pointer.scale, delta.dy * pointer.scale * 0.65);
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    const pointer = drag.current;
    if (pointer?.id !== event.pointerId) return;
    drag.current = null;
    if (pointer.moved) {
      // Ease out over a short distance without coasting after a fast drag.
      const { target, displayed } = viewAngles.current;
      target.x = clampLook(
        displayed.x + (target.x - displayed.x) * 0.25,
        displayed.x,
      );
      target.y = clampLook(
        displayed.y + (target.y - displayed.y) * 0.25,
        displayed.y,
      );
    }
  }

  return (
    <>
      <div className={styles.intro}>
        {intro}
        <Button
          asChild
          size="lg"
          className={`${hero.primary} ${styles.primary}`}
        >
          <a href="#projects" onClick={transitionToSection}>
            See my projects <ArrowDown aria-hidden="true" />
          </a>
        </Button>
        {actions}
      </div>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- The venue view supports pointer and keyboard camera controls. */}
      <div
        ref={frame}
        className={styles.view}
        data-ready={ready}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Arrow keys look around and Home resets the venue view.
        tabIndex={ready ? 0 : undefined}
        role="application"
        aria-hidden={!ready}
        aria-label={
          ready
            ? "Arena entrance. Drag or use arrow keys to look around. Press Home to reset."
            : undefined
        }
        onKeyDown={useKeys}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerLeave={(event) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId))
            endDrag(event);
        }}
        onPointerCancel={endDrag}
        onLostPointerCapture={(event) => {
          // Touch can release the canvas's implicit capture as the view takes over.
          if (event.target === event.currentTarget) endDrag(event);
        }}
      >
        <div
          className={styles.still}
          style={{ backgroundImage: `url("${still}")` }}
        />
        <Image
          className={styles.poster}
          src={venueImage}
          alt=""
          fill
          unoptimized
          draggable={false}
          fetchPriority="high"
          loading="eager"
          onLoad={usePhoto}
          onError={() => setImageFailed(true)}
        />
        {!ready && (showFallbackLights || visibleFloorArrows > 0) && (
          <div
            className={styles.fallbackLights}
            data-playing={nearby}
            aria-hidden="true"
          >
            <div className={styles.photoBounds}>
              {showFallbackLights && <div className={styles.fallbackDoorway} />}
              <div className={styles.fallbackPath}>
                {floorArrows
                  .slice(0, visibleFloorArrows)
                  .map(({ left, top, width, height }) => (
                    <span
                      key={top}
                      style={{
                        left: `${left}%`,
                        top: `${top}%`,
                        width: `${width}%`,
                        height: `${height * 0.775}%`,
                      }}
                    />
                  ))}
              </div>
            </div>
          </div>
        )}
        {shouldRender && photo && (
          <div ref={canvasLayer} className={styles.canvas} aria-hidden="true">
            <CanvasBoundary onFailure={onFailure}>
              <Suspense fallback={null}>
                <CheckInCanvas
                  photo={photo}
                  advanceView={advanceView}
                  entryTrack={entryTrack}
                  scanState={scanState}
                  visibleFloorArrows={visibleFloorArrows}
                  animate={ready && nearby}
                  onEnter={() => enterLink.current?.click()}
                  onReady={reportFrame}
                  onScan={scanTicket}
                />
              </Suspense>
            </CanvasBoundary>
          </div>
        )}
      </div>
      <EntranceLamp />
      <div className={styles.admission}>
        {entranceOpen && (
          <div className={styles.entryLayer} data-tracking={ready}>
            <div ref={entryTrack} className={styles.entryTrack}>
              <div className={styles.entryCrop}>
                <div className={styles.photoBounds}>
                  <a
                    ref={enterLink}
                    href="#current-work-experience"
                    className={styles.entryGate}
                    onClick={transitionToSection}
                  >
                    <ChevronsUp aria-hidden="true" />
                    Enter the site
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
        <output className="sr-only">
          {scanned
            ? "Ticket scanned."
            : scanState === "scanning"
              ? "Scanning phone pass."
              : ""}
        </output>
        <EventDetails
          scanState={scanState}
          scanButton={scanButton}
          onToggleScan={toggleScan}
        />
        {ready && (
          <LookAround
            frame={frame}
            onKeyDown={useKeys}
            drag={{
              onPointerDown: (event) => startDrag(event, true),
              onPointerMove: moveDrag,
              onPointerUp: endDrag,
              onPointerCancel: endDrag,
              onLostPointerCapture: endDrag,
            }}
            onTurn={(direction) => look(direction * lookStep)}
            onReset={resetView}
            onViewChange={freezeView}
          />
        )}
        <fieldset className={styles.viewControls}>
          <legend className="sr-only">Venue view controls</legend>
          {viewActions.map(({ label, Icon, direction }) => (
            <Button
              key={label}
              type="button"
              size="icon"
              variant="ghost"
              disabled={!ready}
              aria-label={label}
              onPointerUp={direction === 0 ? resetAfterTouch : undefined}
              onClick={() =>
                direction === 0 ? resetView() : look(direction * lookStep)
              }
            >
              <Icon aria-hidden="true" />
            </Button>
          ))}
        </fieldset>
        <output className="sr-only">
          {(failed || contextLost || imageFailed) &&
            "Still view. Phone check-in is available."}
        </output>
      </div>
      <div
        ref={entranceCurtain}
        className={styles.entranceCurtain}
        aria-hidden="true"
      />
    </>
  );
}
