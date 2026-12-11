"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type SyntheticEvent,
} from "react";
import { Button } from "@/components/ui/buttons/button";
import { CanvasBoundary, useWebGLPreview } from "@/components/ui/WebGLPreview";
import EventDetails from "./EventDetails";
import {
  venueImage,
  type Sign,
  type VenuePhoto,
  type VenueView,
} from "./scenario";
import styles from "./check-in.module.css";

const CheckInCanvas = lazy(() => import("./CheckInCanvas"));
const centered: VenueView = { x: 0, y: 0 };

const viewActions = [
  { label: "Look left", Icon: ChevronLeft, direction: -1 },
  { label: "Reset view", Icon: RotateCcw, direction: 0 },
  { label: "Look right", Icon: ChevronRight, direction: 1 },
] as const;

export default function CheckInPreview({
  children,
  still,
}: {
  children: ReactNode;
  still: string;
}) {
  const [scanned, setScanned] = useState(false);
  const [choice, setChoice] = useState<Sign | null>(null);
  const [view, setView] = useState(centered);
  const [photo, setPhoto] = useState<VenuePhoto | null>(null);
  const [imageFailed, setImageFailed] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const scanButton = useRef<HTMLButtonElement>(null);
  const enterLink = useRef<HTMLAnchorElement>(null);
  const restoreScanFocus = useRef(false);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    moved: boolean;
  } | null>(null);
  const { frame, nearby, shouldRender, ready, failed, onReady, onFailure } =
    useWebGLPreview({ trackVisibility: true, rootMargin: "-81px 0px 0px" });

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

  function usePhoto(event: SyntheticEvent<HTMLImageElement>) {
    const element = event.currentTarget;
    const src = element.currentSrc;
    if (!element.naturalWidth) return;
    setPhoto((previous) =>
      previous?.src === src ? previous : { element, src },
    );
    setImageFailed(false);
  }

  function scanTicket() {
    setScanned(true);
  }

  function retry() {
    restoreScanFocus.current = true;
    setChoice(null);
    setScanned(false);
    setView(centered);
  }

  function look(x: number, y = 0) {
    setView((previous) => ({
      x: Math.max(-1, Math.min(1, previous.x + x)),
      y: Math.max(-1, Math.min(1, previous.y + y)),
    }));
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
        setView(centered);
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
      if (touch && Math.abs(y) >= Math.abs(x)) return;
      if (Math.hypot(x, touch ? 0 : y) < 5) return;
      pointer.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    const scale = 4 / event.currentTarget.clientHeight;
    look(-x * scale, touch ? 0 : y * scale);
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
          sizes="max(100vw, calc(177.7svh - 8.9rem))"
          quality={85}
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
            <div className={styles.fallbackPhoto}>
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
                  view={view}
                  scanned={scanned}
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
      <div className={styles.admission}>
        <output className="sr-only">{scanned ? "Ticket scanned." : ""}</output>
        <EventDetails
          scanned={scanned}
          choice={choice}
          scanButton={scanButton}
          enterLink={enterLink}
          onScan={scanTicket}
          onChoose={setChoice}
          onRetry={retry}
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
                direction === 0 ? setView(centered) : look(direction * 0.4)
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
    </>
  );
}
