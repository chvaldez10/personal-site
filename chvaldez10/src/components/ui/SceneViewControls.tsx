import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import type { KeyboardEventHandler, PointerEventHandler } from "react";
import { Button } from "@/components/ui/buttons/button";
import styles from "./scene-hero.module.css";

const viewActions = [
  { label: "Look left", Icon: ChevronLeft, direction: -1 },
  { label: "Reset view", Icon: RotateCcw, direction: 0 },
  { label: "Look right", Icon: ChevronRight, direction: 1 },
] as const;

export default function SceneViewControls({
  disabled,
  onTurn,
  onReset,
  onResetPointerUp,
  onKeyDown,
  className,
}: {
  disabled: boolean;
  onTurn: (direction: number) => void;
  onReset: () => void;
  onResetPointerUp?: PointerEventHandler<HTMLButtonElement>;
  onKeyDown?: KeyboardEventHandler<HTMLButtonElement>;
  className?: string;
}) {
  return (
    <fieldset
      className={[styles.viewControls, className].join(" ")}
      disabled={disabled}
    >
      <legend className="sr-only">View controls</legend>
      {viewActions.map(({ label, Icon, direction }) => (
        <Button
          key={label}
          type="button"
          size="icon"
          variant="ghost"
          aria-label={label}
          onPointerUp={direction === 0 ? onResetPointerUp : undefined}
          onClick={() => (direction === 0 ? onReset() : onTurn(direction))}
          onKeyDown={onKeyDown}
        >
          <Icon aria-hidden="true" />
        </Button>
      ))}
    </fieldset>
  );
}
