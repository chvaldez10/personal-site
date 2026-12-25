import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/buttons/button";

export default function EditorToggle({
  label,
  controls,
  open,
  onToggle,
  disabled,
}: {
  label: string;
  controls: string;
  open: boolean;
  disabled?: boolean;
  onToggle: () => void;
}) {
  return (
    <Button
      type="button"
      disabled={disabled}
      aria-expanded={open}
      aria-controls={controls}
      variant={open ? "outline" : "default"}
      onClick={onToggle}
    >
      {open ? <X aria-hidden="true" /> : <Plus aria-hidden="true" />}
      {open ? "Hide form" : label}
    </Button>
  );
}
