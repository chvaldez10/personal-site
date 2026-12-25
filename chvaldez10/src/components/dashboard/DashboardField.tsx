import { useId, type ComponentProps } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/buttons/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { dashboardFieldClass } from "./formStyles";

export default function DashboardField({
  label,
  id,
  className,
  clear,
  ...props
}: ComponentProps<typeof Input> & {
  label: string;
  clear?: { label: string; onClick: () => void };
}) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  return (
    <div className="relative min-w-0">
      <Label htmlFor={fieldId}>{label}</Label>
      <Input
        {...props}
        id={fieldId}
        className={cn(
          dashboardFieldClass,
          "min-h-10",
          clear && "pr-11",
          className,
        )}
      />
      {clear && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute right-0.5 bottom-0.5"
          disabled={props.disabled || props.readOnly}
          aria-label={clear.label}
          onClick={clear.onClick}
        >
          <X aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}
