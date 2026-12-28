import { cn } from "@/lib/utils";

export default function RouteLoading({
  message,
  className,
}: {
  message: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid min-h-[18rem] place-items-center bg-brand-cream px-4 py-12",
        className,
      )}
    >
      <output
        className="flex w-full max-w-sm items-center gap-4 rounded-2xl border border-border bg-card p-5 text-heading shadow-sm sm:gap-5 sm:p-7"
      >
        <span
          aria-hidden="true"
          className="grid size-12 shrink-0 place-items-center rounded-xl bg-tint text-highlight"
        >
          <span className="size-6 rounded-full border-2 border-current border-r-transparent motion-safe:animate-spin" />
        </span>
        <span className="text-base font-semibold">{message}</span>
      </output>
    </div>
  );
}
