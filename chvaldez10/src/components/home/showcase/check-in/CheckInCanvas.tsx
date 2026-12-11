"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import CheckInVenue, { type VenueProps } from "./CheckInVenue";
import { venueFov } from "./scenario";

const camera = {
  fov: venueFov,
  position: [0, 0, 0] as [number, number, number],
  near: 0.1,
  far: 40,
};

function FirstFrame({ onReady }: { onReady: (ready: boolean) => void }) {
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const needsReveal = useRef(true);
  const revealFrame = useRef<number | null>(null);

  useEffect(() => {
    const canvas = gl.domElement;

    function cancelReveal() {
      if (revealFrame.current !== null)
        cancelAnimationFrame(revealFrame.current);
      revealFrame.current = null;
    }

    function hide(event: Event) {
      event.preventDefault();
      cancelReveal();
      onReady(false);
    }

    function show() {
      needsReveal.current = true;
      invalidate();
    }

    canvas.addEventListener("webglcontextlost", hide);
    canvas.addEventListener("webglcontextrestored", show);
    show();
    return () => {
      cancelReveal();
      canvas.removeEventListener("webglcontextlost", hide);
      canvas.removeEventListener("webglcontextrestored", show);
    };
  }, [gl, invalidate, onReady]);

  useFrame(() => {
    if (!needsReveal.current || gl.getContext().isContextLost()) return;
    needsReveal.current = false;
    // The canvas becomes visible after R3F has painted the photograph.
    revealFrame.current = requestAnimationFrame(() => {
      revealFrame.current = null;
      if (!gl.getContext().isContextLost()) onReady(true);
    });
  });

  return null;
}

export default function CheckInCanvas({
  onReady,
  animate,
  ...venue
}: VenueProps & {
  onReady: (ready: boolean) => void;
}) {
  return (
    <Canvas
      camera={camera}
      frameloop={animate ? "always" : "demand"}
      dpr={[1, 2]}
      gl={{ alpha: false, antialias: false, powerPreference: "low-power" }}
      resize={{ scroll: false }}
    >
      <CheckInVenue {...venue} animate={animate} />
      <FirstFrame onReady={onReady} />
    </Canvas>
  );
}
