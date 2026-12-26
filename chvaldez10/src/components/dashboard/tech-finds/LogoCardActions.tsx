import { ArrowDown, ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/buttons/button";
import type { AdminLogo } from "@/types/media";
import { EditLogoDialog } from "./LogoUploadForm";

type ReorderActions = {
  previousId?: AdminLogo["id"];
  nextId?: AdminLogo["id"];
  onMove: (targetId: AdminLogo["id"], button: HTMLButtonElement) => void;
};

export default function LogoCardActions({
  logo,
  name,
  disabled,
  deleting,
  error,
  reorder,
  onEditComplete,
  onDelete,
}: {
  logo: AdminLogo;
  name: string;
  disabled: boolean;
  deleting: boolean;
  error?: string;
  reorder?: ReorderActions;
  onEditComplete: (saved: boolean) => void;
  onDelete: () => void;
}) {
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <EditLogoDialog
          logo={logo}
          disabled={disabled}
          onComplete={onEditComplete}
        />
        <Button
          type="button"
          size="sm"
          variant="destructive"
          disabled={disabled}
          aria-label={`Delete ${logo.label || logo.alt || "logo"}`}
          onClick={onDelete}
        >
          {deleting ? "Deleting…" : "Delete"}
        </Button>
        {reorder && (
          <div className="flex gap-2">
            {[
              { direction: "up", targetId: reorder.previousId, Icon: ArrowUp },
              { direction: "down", targetId: reorder.nextId, Icon: ArrowDown },
            ].map(({ direction, targetId, Icon }) => (
              <Button
                key={direction}
                type="button"
                size="iconSm"
                variant="outline"
                aria-label={`Move ${name} ${direction}`}
                aria-disabled={disabled || !targetId}
                className="aria-disabled:opacity-50"
                onClick={(event) => {
                  if (!disabled && targetId)
                    reorder.onMove(targetId, event.currentTarget);
                }}
              >
                <Icon aria-hidden="true" />
              </Button>
            ))}
          </div>
        )}
      </div>
      <output className="block text-sm text-red-700 not-empty:mt-2">
        {error}
      </output>
    </div>
  );
}
