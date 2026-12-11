import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";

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
          className="h-12 cursor-pointer rounded-xl border-orange-200 bg-white px-4 pr-14 text-base font-medium text-gray-900 shadow-sm transition-[border-color,box-shadow] hover:border-orange-400 hover:shadow-md focus-visible:border-orange-500 focus-visible:ring-4 focus-visible:ring-orange-100 disabled:shadow-none"
          iconClassName="right-2 size-8 rounded-lg border border-orange-200 bg-orange-50 p-2 text-orange-700"
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </NativeSelect>
      </div>
      {children}
    </div>
  );
}
