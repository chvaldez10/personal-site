"use client";

import {
  useId,
  type ComponentPropsWithRef,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import {
  DndContext,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import {
  SortableContext,
  rectSortingStrategy,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { cn } from "@/lib/utils";

export function SortableList<Id extends UniqueIdentifier>({
  ids,
  "aria-label": label,
  instructions = "Use the move up and move down buttons to reorder items.",
  onMove,
  onDragChange,
  className,
  layout = "list",
  autoScroll = true,
  children,
}: {
  ids: Id[];
  "aria-label"?: string;
  instructions?: string;
  onMove: (id: Id, targetId: Id) => void;
  onDragChange?: (dragging: boolean) => void;
  className?: string;
  layout?: "list" | "grid";
  autoScroll?: boolean;
  children: ReactNode;
}) {
  const id = useId();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );
  return (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={pointerWithin}
      autoScroll={autoScroll}
      accessibility={{
        screenReaderInstructions: {
          draggable: instructions,
        },
      }}
      onDragStart={() => onDragChange?.(true)}
      onDragCancel={() => onDragChange?.(false)}
      onDragEnd={({ active, over }) => {
        onDragChange?.(false);
        if (!over || active.id === over.id) return;
        const source = ids.find((item) => item === active.id);
        const target = ids.find((item) => item === over.id);
        if (source !== undefined && target !== undefined)
          onMove(source, target);
      }}
    >
      <SortableContext
        items={ids}
        strategy={
          layout === "grid" ? rectSortingStrategy : verticalListSortingStrategy
        }
      >
        <ol className={className} aria-label={label}>
          {children}
        </ol>
      </SortableContext>
    </DndContext>
  );
}

export function SortableListItem({
  itemId,
  disabled,
  className,
  style,
  children,
  ...props
}: Omit<ComponentPropsWithoutRef<"li">, "children"> & {
  itemId: UniqueIdentifier;
  disabled?: boolean;
  children: (handle: ComponentPropsWithRef<"button">) => ReactNode;
}) {
  const {
    attributes,
    listeners,
    setActivatorNodeRef,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: itemId, disabled });
  return (
    <li
      {...props}
      ref={setNodeRef}
      className={cn(
        className,
        isDragging && "relative z-10 pointer-events-none shadow-lg",
      )}
      style={{
        ...style,
        transform: transform
          ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
          : style?.transform,
        transition: transition ?? style?.transition,
      }}
    >
      {children({ ...attributes, ...listeners, ref: setActivatorNodeRef })}
    </li>
  );
}
