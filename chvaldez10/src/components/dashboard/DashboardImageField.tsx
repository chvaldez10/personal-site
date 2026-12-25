import { useRef } from "react";
import { IMAGE_TYPES } from "@/lib/images/upload.client";
import DashboardField from "./DashboardField";

export default function DashboardImageField({
  id,
  label,
  name,
  required,
  selected,
  onSelect,
}: {
  id?: string;
  label: string;
  name: string;
  required?: boolean;
  selected: boolean;
  onSelect: (file: File | undefined) => void;
}) {
  const input = useRef<HTMLInputElement>(null);

  function clear() {
    if (!input.current) return;
    input.current.value = "";
    onSelect(undefined);
    input.current.focus();
  }

  return (
    <DashboardField
      ref={input}
      id={id}
      label={label}
      name={name}
      type="file"
      className="file:h-full"
      accept={IMAGE_TYPES.join(",")}
      required={required}
      onChange={(event) => onSelect(event.currentTarget.files?.[0])}
      clear={
        selected ? { label: "Clear selected image", onClick: clear } : undefined
      }
    />
  );
}
