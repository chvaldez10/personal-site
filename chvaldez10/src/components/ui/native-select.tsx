import type { ComponentProps } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import styles from "./native-select.module.css";

export function NativeSelect({
  className,
  ...props
}: ComponentProps<"select">) {
  return (
    <div className="relative w-full min-w-0" data-slot="native-select-wrapper">
      <select
        data-slot="native-select"
        className={cn(
          styles.picker,
          "block w-full appearance-none truncate h-12 cursor-pointer rounded-xl border border-orange-200 bg-card px-4 pr-14 text-base font-medium text-gray-900 shadow-sm transition-[border-color,box-shadow] hover:border-orange-400 hover:shadow-md focus-visible:border-orange-500 focus-visible:ring-4 focus-visible:ring-orange-100 focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none",
          className,
        )}
        {...props}
      />
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -translate-y-1/2 right-2 size-8 rounded-lg border border-orange-200 bg-tint p-2 text-highlight"
      />
    </div>
  );
}

export function NativeSelectOption({
  children,
  detail,
  ...props
}: Omit<ComponentProps<"option">, "children"> & {
  children: string;
  detail?: string;
}) {
  return (
    <option
      data-slot="native-select-option"
      data-detail={detail}
      aria-label={detail ? `${children}, ${detail}` : undefined}
      {...props}
    >
      {children}
    </option>
  );
}
