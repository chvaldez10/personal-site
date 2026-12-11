"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, ChevronsUp, RotateCcw } from "lucide-react";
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
import { CanvasBoundary, useWebGLPreview } from "@/components/ui/WebGLPreview";
import EventDetails from "./EventDetails";
import styles from "./check-in.module.css";
import still from "./entrance-still.json";
import {
  scanDuration,
  venueImage,
  type ScanState,
  type Sign,
  type VenueView,
} from "./scenario";

const CheckInCanvas = lazy(() => import("./CheckInCanvas"));

const viewActions = [
  { label: "Look left", Icon: ChevronLeft, direction: -1 },
  { label: "Reset view", Icon: RotateCcw, direction: 0 },
  { label: "Look right", Icon: ChevronRight, direction: 1 },
] as const;

export default function CheckInPreview({ children }: { children: ReactNode }) {
  const [scanState, setScanState] = useState<ScanState>("ready");
  const [choice, setChoice] = useState<Sign | null>(null);
  const [photo, setPhoto] = useState<HTMLImageElement | null>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const viewTarget = useRef<VenueView>({ x: 0, y: 0 });
  const scanButton = useRef<HTMLButtonElement>(null);
  const enterLink = useRef<HTMLAnchorElement>(null);
  const entryTrack = useRef<HTMLDivElement>(null);
  const entranceCurtain = useRef<HTMLDivElement>(null);
  const entranceAnimations = useRef<Animation[]>([]);
  const restoreScanFocus = useRef(false);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    scale: number;
    moved: boolean;
  } | null>(null);
  const { frame, nearby, shouldRender, ready, failed, onReady, onFailure } =
    useWebGLPreview({ trackVisibility: true, rootMargin: "-81px 0px 0px" });

  const scanned = scanState === "admitted";
  const showFallbackLights = !ready && (failed || contextLost || imageFailed);

  const reportFrame = useCallback(
    (usable: boolean) => {
      onReady(usable);
      setContextLost(!usable);
    },
    [onReady],
  );

  useEffect(() => {
    if (scanned) {
      enterLink.current?.focus({ preventScroll: true });
    } else if (restoreScanFocus.current) {
      restoreScanFocus.current = false;
      scanButton.current?.focus({ preventScroll: true });
    }
  }, [scanned]);

  useEffect(() => {
    if (scanState !== "scanning") return;
    const timer = window.setTimeout(
      () => setScanState("admitted"),
      scanDuration,
    );
    return () => window.clearTimeout(timer);
  }, [scanState]);

  useEffect(() => {
    const animations = entranceAnimations.current;
    return () =>
      animations.splice(0).forEach((animation) => animation.cancel());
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
    setChoice(null);
    setScanState("ready");
    resetView();
  }

  async function enterSite(event: MouseEvent<HTMLAnchorElement>) {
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

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduce ? 340 : 500;
    const departure = curtain.animate(
      [{ opacity: 0 }, { opacity: 0, offset: 0.16 }, { opacity: 1 }],
      { duration, easing: "ease-in-out", fill: "both" },
    );
    animations.push(departure);

    if (frame.current) {
      const stage = frame.current.getBoundingClientRect();
      const entrance = event.currentTarget.getBoundingClientRect();
      const originX = entrance.left + entrance.width / 2 - stage.left;
      const originY = entrance.top + entrance.height / 2 - stage.top;
      const transformOrigin = `${originX}px ${originY}px`;
      animations.push(
        frame.current.animate(
          [
            { transform: "scale(1)", transformOrigin },
            {
              transform: reduce ? "scale(1.06)" : "scale(1.42)",
              transformOrigin,
            },
          ],
          { duration, easing: "ease-in", fill: "both" },
        ),
      );
    }

    try {
      await departure.finished;
      if (window.location.hash !== hash)
        window.history.pushState(null, "", hash);
      destination.scrollIntoView({ behavior: "instant", block: "start" });
      destination.focus({ preventScroll: true });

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

  function resetView() {
    viewTarget.current = { x: 0, y: 0 };
  }

  function look(x: number, y = 0) {
    const target = viewTarget.current;
    target.x = Math.max(-1, Math.min(1, target.x + x));
    target.y = Math.max(-1, Math.min(1, target.y + y));
  }

  function useKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (!ready) return;
    switch (event.key) {
      case "ArrowLeft":
        look(-0.4);
        break;
      case "ArrowRight":
        look(0.4);
        break;
      case "ArrowUp":
        look(0, 0.4);
        break;
      case "ArrowDown":
        look(0, -0.4);
        break;
      case "Home":
        resetView();
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!ready || !event.isPrimary || event.button !== 0) return;
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      scale: 4 / event.currentTarget.clientHeight,
      moved: false,
    };
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const pointer = drag.current;
    if (!ready || pointer?.id !== event.pointerId) return;
    const x = event.clientX - pointer.x;
    const y = event.clientY - pointer.y;
    const touch = event.pointerType === "touch";
    if (!pointer.moved) {
      if (Math.hypot(x, y) < 5) return;
      if (touch && Math.abs(y) >= Math.abs(x)) {
        drag.current = null;
        return;
      }
      pointer.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    look(-x * pointer.scale, touch ? 0 : y * pointer.scale);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id === event.pointerId) drag.current = null;
  }

  return (
    <>
      {children}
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
            ? "Arena entrance. Use arrow keys to look around and Home to reset."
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
        onLostPointerCapture={endDrag}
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
        {showFallbackLights && (
          <div
            className={styles.fallbackLights}
            data-playing={nearby}
            aria-hidden="true"
          >
            <div className={styles.photoBounds}>
              <div className={styles.fallbackDoorway} />
            </div>
          </div>
        )}
        {shouldRender && photo && (
          <div className={styles.canvas} aria-hidden="true">
            <CanvasBoundary onFailure={onFailure}>
              <Suspense fallback={null}>
                <CheckInCanvas
                  photo={photo}
                  viewTarget={viewTarget}
                  entryTrack={entryTrack}
                  scanState={scanState}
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
      {scanned && (
        <div className={styles.entryLayer} data-tracking={ready}>
          <div ref={entryTrack} className={styles.entryTrack}>
            <div className={styles.entryCrop}>
              <div className={styles.photoBounds}>
                <a
                  ref={enterLink}
                  href="#current-work-experience"
                  className={styles.entryGate}
                  onClick={enterSite}
                >
                  <ChevronsUp aria-hidden="true" />
                  Enter the site
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
      <div className={styles.admission}>
        <output className="sr-only">
          {scanned
            ? "Ticket scanned."
            : scanState === "scanning"
              ? "Scanning phone pass."
              : ""}
        </output>
        <EventDetails
          scanState={scanState}
          choice={choice}
          scanButton={scanButton}
          onToggleScan={toggleScan}
          onChoose={setChoice}
        />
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
              onClick={() =>
                direction === 0 ? resetView() : look(direction * 0.4)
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
