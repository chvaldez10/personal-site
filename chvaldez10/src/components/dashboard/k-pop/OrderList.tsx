import type { ReactNode } from "react";
import { GripVertical } from "lucide-react";
import { SortableList, SortableListItem } from "@/components/ui/SortableList";
import { Button } from "@/components/ui/buttons/button";

export default function OrderList<Item, Id extends string | number>({
  items,
  itemId,
  name,
  label,
  disabled,
  onMove,
  children,
}: {
  items: Item[];
  itemId: (item: Item) => Id;
  name: (item: Item) => string;
  label: string;
  disabled: boolean;
  onMove: (id: Id, targetId: Id) => void;
  children: (item: Item) => ReactNode;
}) {
  const ids = items.map(itemId);
  return (
    <SortableList
      ids={ids}
      onMove={onMove}
      instructions="Use the up and down arrow keys to reorder."
      aria-label={label}
      className="divide-y divide-orange-100"
    >
      {items.map((item, index) => (
        <SortableListItem
          key={ids[index]}
          itemId={ids[index]}
          disabled={items.length < 2 || disabled}
          className="flex items-center gap-2 bg-card py-2 motion-reduce:transition-none!"
        >
          {(handle) => (
            <>
              {items.length > 1 && (
                <Button
                  {...handle}
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Drag ${name(item)}`}
                  title="Drag or use the up and down arrow keys to reorder"
                  className="shrink-0 touch-none cursor-grab active:cursor-grabbing"
                  onKeyDown={(event) => {
                    if (
                      disabled ||
                      (event.key !== "ArrowUp" && event.key !== "ArrowDown")
                    )
                      return;
                    event.preventDefault();
                    const target =
                      ids[index + (event.key === "ArrowUp" ? -1 : 1)];
                    if (target !== undefined) onMove(ids[index], target);
                  }}
                >
                  <GripVertical aria-hidden="true" />
                </Button>
              )}
              <span
                aria-hidden="true"
                className="w-5 shrink-0 text-xs text-muted-foreground tabular-nums"
              >
                {index + 1}
              </span>
              {children(item)}
            </>
          )}
        </SortableListItem>
      ))}
    </SortableList>
  );
}
