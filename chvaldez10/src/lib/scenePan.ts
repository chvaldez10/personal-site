import type { KeyboardEvent, PointerEvent } from "react";

export function beginPan(
  event: PointerEvent,
  expanded = false,
  mouseThreshold = 0,
) {
  return {
    id: event.pointerId,
    x: event.clientX,
    y: event.clientY,
    horizontal: event.pointerType === "touch" && !expanded,
    threshold: event.pointerType === "touch" ? 10 : mouseThreshold,
    moved: false,
    ignored: false,
  };
}

export type ScenePan = ReturnType<typeof beginPan>;

export function movePan(pointer: ScenePan, event: PointerEvent) {
  if (pointer.ignored || pointer.id !== event.pointerId) return;
  const dx = event.clientX - pointer.x;
  const dy = event.clientY - pointer.y;
  const first = !pointer.moved;
  if (first) {
    if (Math.hypot(dx, dy) < pointer.threshold) return;
    // Decide once. A diagonal scroll must never become a pan halfway through.
    if (pointer.horizontal && Math.abs(dx) <= 1.5 * Math.abs(dy)) {
      pointer.ignored = true;
      return;
    }
    pointer.moved = true;
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
  }
  pointer.x = event.clientX;
  pointer.y = event.clientY;
  return { dx, dy: pointer.horizontal ? 0 : dy, first };
}

export function handleSceneKey(
  event: KeyboardEvent<HTMLElement>,
  step: number,
  turn: (horizontal: number, vertical?: number) => void,
  reset: () => void,
) {
  switch (event.key) {
    case "ArrowLeft":
      turn(-step);
      break;
    case "ArrowRight":
      turn(step);
      break;
    case "ArrowUp":
      turn(0, step);
      break;
    case "ArrowDown":
      turn(0, -step);
      break;
    case "Home":
      reset();
      break;
    default:
      return;
  }
  event.preventDefault();
}
