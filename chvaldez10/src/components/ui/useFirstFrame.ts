import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";

export function useFirstFrame(onReady: (ready: boolean) => void) {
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
      needsReveal.current = false;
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
    if (
      !needsReveal.current ||
      revealFrame.current !== null ||
      gl.getContext().isContextLost()
    )
      return;
    // The canvas becomes visible after R3F has painted the scene.
    revealFrame.current = requestAnimationFrame(() => {
      revealFrame.current = null;
      if (gl.getContext().isContextLost()) return;
      needsReveal.current = false;
      onReady(true);
    });
  });

  return needsReveal;
}
