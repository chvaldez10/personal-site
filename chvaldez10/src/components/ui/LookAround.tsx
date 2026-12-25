import {
  useEffect,
  useState,
  useRef,
  type RefObject,
  type HTMLAttributes,
  type KeyboardEventHandler,
} from "react";
import {
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minimize,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/buttons/button";
import styles from "./look-around.module.css";

type LookAroundProps = {
  label?: string;
  frame?: RefObject<HTMLDivElement | null>;
  drag: Pick<
    HTMLAttributes<HTMLDivElement>,
    | "onPointerDown"
    | "onPointerMove"
    | "onPointerUp"
    | "onPointerCancel"
    | "onLostPointerCapture"
  >;
  onKeyDown: KeyboardEventHandler<HTMLDialogElement>;
  onTurn: (direction: -1 | 1) => void;
  onReset: () => void;
  onViewChange: () => void;
};

function transitionView(change: () => void) {
  if (
    document.startViewTransition &&
    !matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    document.startViewTransition(change);
  } else {
    change();
  }
}

export default function LookAround({
  label = "Look around",
  frame,
  drag,
  onTurn,
  onKeyDown,
  onReset,
  onViewChange,
}: LookAroundProps) {
  const dialog = useRef<HTMLDialogElement>(null);

  const [toolsVisible, setToolsVisible] = useState(false);
  const hideTimer = useRef<number | undefined>(undefined);
  const tap = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => () => window.clearTimeout(hideTimer.current), []);

  function showTools() {
    window.clearTimeout(hideTimer.current);
    setToolsVisible(true);
    hideTimer.current = window.setTimeout(() => setToolsVisible(false), 3000);
  }

  // Keep the same camera crop when the inline hero is taller than the screen.
  useEffect(() => {
    const scene = frame?.current;
    const hero = scene?.parentElement;
    if (!scene || !hero) return;
    const observer = new ResizeObserver(() => {
      scene.style.setProperty("--hero-height", hero.clientHeight + "px");
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [frame]);

  function close() {
    window.clearTimeout(hideTimer.current);
    setToolsVisible(false);
    onViewChange();
    transitionView(() => dialog.current?.close());
  }

  return (
    <>
      <Button
        className={styles.trigger}
        type="button"
        size="icon"
        variant="ghost"
        aria-label={label}
        aria-haspopup="dialog"
        onClick={(event) => {
          const { left, top } = event.currentTarget.getBoundingClientRect();
          const viewer = dialog.current;
          if (!viewer) return;
          viewer.style.setProperty("--left", left + "px");
          viewer.style.setProperty("--top", top + "px");
          viewer.dataset.side = left < window.innerWidth / 2 ? "left" : "right";
          onViewChange();
          transitionView(() => dialog.current?.showModal());
        }}
      >
        <Maximize aria-hidden="true" />
      </Button>
      <dialog
        ref={dialog}
        className={styles.viewer}
        aria-label={label}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onKeyDown={onKeyDown}
      >
        <div
          role="application"
          aria-label="Drag to look around"
          className={styles.surface}
          {...drag}
          onPointerDown={(event) => {
            tap.current = event.isPrimary
              ? { x: event.clientX, y: event.clientY }
              : null;
            drag.onPointerDown?.(event);
          }}
          onPointerMove={(event) => {
            const start = tap.current;
            if (
              start &&
              Math.hypot(event.clientX - start.x, event.clientY - start.y) >= 10
            ) {
              tap.current = null;
              setToolsVisible(false);
            }
            drag.onPointerMove?.(event);
          }}
          onPointerUp={(event) => {
            drag.onPointerUp?.(event);
            if (tap.current) showTools();
            tap.current = null;
          }}
        />
        <Button
          className={styles.exit}
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Done"
          onClick={close}
        >
          <Minimize aria-hidden="true" />
        </Button>
        <div
          className={styles.tools}
          data-visible={toolsVisible}
          onPointerDown={showTools}
        >
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Look left"
            onClick={() => onTurn(-1)}
          >
            <ChevronLeft aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Reset view"
            onClick={onReset}
          >
            <RotateCcw aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Look right"
            onClick={() => onTurn(1)}
          >
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      </dialog>
    </>
  );
}
