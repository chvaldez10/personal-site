import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

export default function WorkoutSelectField({
  id,
  label,
  children,
  options,
  value,
  onValueChange,
  disabled,
  placeholder = "Select an option",
}: {
  id: string;
  label: string;
  children?: ReactNode;
  options: readonly { value: string; label: string }[];
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
}) {
  const hasSelection = options.some((option) => option.value === value);
  return (
    <div>
      <Label htmlFor={id} className="text-gray-800">
        {label}
      </Label>
      <div className="mt-2">
        <NativeSelect
          id={id}
          value={hasSelection ? value : ""}
          disabled={disabled || options.length === 0}
          onChange={(event) => onValueChange(event.currentTarget.value)}
        >
          <NativeSelectOption value="" disabled>
            {placeholder}
          </NativeSelectOption>
          {options.map((option) => (
            <NativeSelectOption key={option.value} value={option.value}>
              {option.label}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      </div>
      {children}
    </div>
  );
}
