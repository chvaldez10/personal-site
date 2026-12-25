"use client";

import { Component, useEffect, useRef, useState, type ReactNode } from "react";

let supportsWebGL: boolean | undefined;

function canRenderScene() {
  if (supportsWebGL !== undefined) return supportsWebGL;
  try {
    const context = document.createElement("canvas").getContext("webgl2");
    supportsWebGL = context !== null;
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    supportsWebGL = false;
  }
  return supportsWebGL;
}

// Measure once for all mounted scenes. Browser chrome can change innerHeight
// mid-scroll without changing the intended crop or drawing buffer.
const scenes = new Set<HTMLElement>();
let viewport:
  { width: number; height: number; svh: number; large: string } | undefined;

function measureViewport() {
  const { innerWidth: width, innerHeight: height } = window;
  if (
    viewport &&
    viewport.width === width &&
    Math.abs(viewport.height - height) < Math.max(160, viewport.height * 0.25)
  )
    return;

  const probe = document.createElement("div");
  probe.style.cssText =
    "position: fixed; visibility: hidden; height: 100svh; max-height: 100lvh";
  document.body.append(probe);
  const size = getComputedStyle(probe);
  viewport = {
    width,
    height,
    svh: Number.parseFloat(size.height) / 100,
    large: size.maxHeight,
  };
  probe.remove();
  scenes.forEach(applyViewport);
}

function applyViewport(section: HTMLElement) {
  if (!viewport) return;
  if (viewport.svh > 0)
    section.style.setProperty("--scene-svh", viewport.svh + "px");
  if (viewport.large !== "none")
    section.style.setProperty("--scene-height", viewport.large);
}

function stabilizeSceneSize(frame: HTMLElement) {
  if (!matchMedia("(pointer: coarse)").matches) return;
  const section = frame.closest<HTMLElement>("section, header") ?? frame;
  if (!scenes.size) {
    measureViewport();
    window.addEventListener("resize", measureViewport);
  }
  scenes.add(section);
  applyViewport(section);
  return () => {
    scenes.delete(section);
    section.style.removeProperty("--scene-svh");
    section.style.removeProperty("--scene-height");
    if (!scenes.size) {
      window.removeEventListener("resize", measureViewport);
      viewport = undefined;
    }
  };
}

export function useWebGLPreview({ rootMargin = "0px", enabled = true } = {}) {
  const frame = useRef<HTMLDivElement>(null);
  const [nearby, setNearby] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (frame.current) return stabilizeSceneSize(frame.current);
  }, []);

  useEffect(() => {
    const element = frame.current;
    if (!enabled || !element) return;
    function loadScene() {
      if (canRenderScene()) setLoaded(true);
      else setFailed(true);
    }

    if (typeof IntersectionObserver === "undefined") {
      const frameId = requestAnimationFrame(() => {
        setNearby(true);
        loadScene();
      });
      return () => cancelAnimationFrame(frameId);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setNearby(entry.isIntersecting);
        if (entry.isIntersecting) loadScene();
      },
      { rootMargin },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [enabled, rootMargin]);

  return {
    frame,
    nearby,
    shouldRender: enabled && loaded && !failed,
    ready: enabled && ready && !failed,
    failed,
    onReady: setReady,
    onFailure: () => setFailed(true),
  };
}

export class CanvasBoundary extends Component<
  { children: ReactNode; onFailure: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFailure();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
