import { Button } from "@/components/ui/buttons/button";

export default function DashboardSwitch<Value extends string>({
  label,
  options,
  value,
  onChange,
  disabled,
}: {
  label: string;
  options: readonly Value[];
  value: Value;
  onChange: (value: Value) => void;
  disabled?: boolean;
}) {
  return (
    <fieldset
      className="grid min-w-0 grid-flow-col auto-cols-fr gap-1 rounded-lg bg-muted p-1 sm:w-fit sm:auto-cols-[minmax(var(--button-min-width),1fr)]"
      disabled={disabled}
    >
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <Button
          key={option}
          type="button"
          size="sm"
          variant="ghost"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          className="rounded-md capitalize text-muted-foreground hover:text-heading aria-pressed:bg-card aria-pressed:text-heading aria-pressed:shadow-sm max-sm:min-w-0 max-sm:px-1"
        >
          {option}
        </Button>
      ))}
    </fieldset>
  );
}
