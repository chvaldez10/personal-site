import type { ReactNode } from "react";
import { GripVertical } from "lucide-react";
import { Button } from "@/components/ui/buttons/button";
import LogoImage from "@/components/ui/LogoImage";
import { SortableListItem } from "@/components/ui/SortableList";
import type { AdminLogo } from "@/types/media";

export default function LogoCard({
  logo,
  name,
  reorderable,
  pending,
  children,
}: {
  logo: AdminLogo;
  name: string;
  reorderable: boolean;
  pending: boolean;
  children: ReactNode;
}) {
  return (
    <SortableListItem
      itemId={logo.id}
      data-logo-id={logo.id}
      disabled={pending || !reorderable}
      className="flex min-w-0 flex-col justify-between gap-3 rounded-md border border-orange-200 bg-brand-cream p-3"
    >
      {(handle) => (
        <>
          <div className="flex items-start gap-3">
            <LogoImage src={logo.src} alt={logo.alt} />
            <div className="min-w-0 [overflow-wrap:anywhere]">
              <p className="font-medium">{name}</p>
              <p className="text-xs text-gray-600">
                {logo.active === false ? "Hidden" : "Visible on the home page"}
              </p>
              <p className="mt-1 text-sm text-gray-700">{logo.description}</p>
            </div>
            {reorderable && (
              <Button
                {...handle}
                type="button"
                variant="ghost"
                size="icon"
                tabIndex={-1}
                aria-label={`Drag ${name}`}
                disabled={pending}
                className="ml-auto shrink-0 touch-none cursor-grab active:cursor-grabbing"
              >
                <GripVertical aria-hidden="true" />
              </Button>
            )}
          </div>
          {children}
        </>
      )}
    </SortableListItem>
  );
}
