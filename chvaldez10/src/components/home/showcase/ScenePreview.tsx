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
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/buttons/button";
import { CanvasBoundary, useWebGLPreview } from "@/components/ui/WebGLPreview";
import boxOfficePoster from "../../../../public/images/showcase/box-office.webp";
import styles from "./showcase.module.css";

export type ScenePreviewProps =
  | { kind: "workbench"; selected: "sketch" | "build" | "test" }
  | {
      kind: "box-office";
      demoOpened: boolean;
      show: number;
      printCount: number;
      eventTitle?: string;
      eventUrl?: string;
      banner?: string | null;
    };

const ShowcaseCanvas = lazy(() => import("./ShowcaseCanvas"));

const viewActions = [
  { id: "left", label: "Look left", Icon: ChevronLeft },
  { id: "center", label: "Reset view", Icon: RotateCcw },
  { id: "right", label: "Look right", Icon: ChevronRight },
] as const;

export type WorkbenchViewAction = (typeof viewActions)[number]["id"];
export type WorkbenchLook = (action: WorkbenchViewAction) => void;

export default function ScenePreview({
  printer,
  intro,
  children,
  ...props
}: ScenePreviewProps & {
  printer?: React.RefObject<HTMLSpanElement | null>;
  intro?: ReactNode;
  children?: ReactNode;
}) {
  const [canStart, setCanStart] = useState(false);
  const look = useRef<WorkbenchLook | null>(null);
  const registerLook = useCallback((handler: WorkbenchLook | null) => {
    look.current = handler;
  }, []);
  const browsing = props.kind === "box-office" && !props.demoOpened;
  useEffect(() => {
    // The static frame has the same camera as the canvas. Browsing and the
    // event ticket work without a second WebGL context on touch devices.
    if (browsing && matchMedia("(pointer: coarse), (max-width: 860px)").matches)
      return;
    if (typeof requestIdleCallback === "function") {
      const start = requestIdleCallback(() => setCanStart(true), {
        timeout: 500,
      });
      return () => cancelIdleCallback(start);
    }

    const start = window.setTimeout(() => setCanStart(true), 150);
    return () => window.clearTimeout(start);
  }, [browsing]);

  const { frame, nearby, shouldRender, ready, failed, onReady, onFailure } =
    useWebGLPreview({ enabled: canStart });
  const interactive = props.kind === "workbench" && ready;

  return (
    <div className={styles.scene}>
      {intro}
      <div
        ref={frame}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- The workbench handles arrow keys and Home.
        tabIndex={interactive ? 0 : undefined}
        role={interactive ? "application" : undefined}
        aria-label={
          interactive
            ? "3D workbench. Use arrow keys to look around and Home to reset."
            : undefined
        }
        className={styles.preview}
        data-scene={props.kind}
        data-ready={ready}
      >
        {props.kind === "box-office" && (
          <div className={styles.poster}>
            <Image
              src={boxOfficePoster}
              alt=""
              fill
              sizes="(min-width: 112rem) 40rem, (min-width: 861px) 36vw, (min-width: 430px) 24rem, 90vw"
              quality={85}
              onError={() => setCanStart(true)}
            />
            <span aria-hidden="true">{props.eventTitle ?? "Calgary"}</span>
          </div>
        )}
        {shouldRender && (
          <div
            className={styles.canvas}
            style={
              props.kind === "box-office" && props.eventUrl
                ? { pointerEvents: "auto" }
                : undefined
            }
            aria-hidden="true"
          >
            <CanvasBoundary onFailure={onFailure}>
              <Suspense fallback={null}>
                <ShowcaseCanvas
                  {...props}
                  frame={frame}
                  registerLook={registerLook}
                  nearby={nearby}
                  onReady={onReady}
                />
              </Suspense>
            </CanvasBoundary>
          </div>
        )}
        {props.kind === "box-office" && (
          <>
            {props.banner && (
              <WindowArt key={props.banner} src={props.banner} />
            )}
            <span aria-hidden="true" className={styles.printer} ref={printer} />
          </>
        )}
      </div>
      <div className={styles.sceneTools}>
        {interactive && (
          <fieldset className={styles.viewControls}>
            <legend className="sr-only">Workbench view controls</legend>
            {viewActions.map(({ id, label, Icon }) => (
              <Button
                key={id}
                type="button"
                size="icon"
                variant="ghost"
                aria-label={label}
                onClick={() => look.current?.(id)}
              >
                <Icon aria-hidden="true" />
              </Button>
            ))}
          </fieldset>
        )}
        <output className={styles.sceneStatus}>
          {props.kind === "workbench" &&
            (failed ? "3D view unavailable." : !ready ? "Loading 3D…" : "")}
        </output>
      </div>
      {children}
    </div>
  );
}

function WindowArt({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);
  return failed ? null : (
    <div className={styles.windowArt}>
      <Image
        alt=""
        src={src}
        fill
        sizes="(min-width: 112rem) 8rem, (min-width: 861px) 8vw, (min-width:430px) 5rem, 18vw"
        onError={() => setFailed(true)}
      />
    </div>
  );
}
