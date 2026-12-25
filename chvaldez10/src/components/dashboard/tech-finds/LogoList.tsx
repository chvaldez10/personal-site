"use client";

import { useRef, useState } from "react";
import { useMutation } from "convex/react";
import { ConvexError } from "convex/values";
import { api } from "@convex/_generated/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SortableList } from "@/components/ui/SortableList";
import type { AdminLogo } from "@/types/media";
import { dashboardCardClass } from "../formStyles";
import LogoCard from "./LogoCard";
import LogoCardActions from "./LogoCardActions";

type LogoId = AdminLogo["id"];
type Move = {
  id: LogoId;
  targetId: LogoId;
  placement: "before" | "after";
};

function applyMove(logos: AdminLogo[], { id, targetId, placement }: Move) {
  const source = logos.find((logo) => logo.id === id);
  if (!source) return logos;
  const next = logos.filter((logo) => logo.id !== id);
  const targetIndex = next.findIndex((logo) => logo.id === targetId);
  if (targetIndex === -1) return logos;
  next.splice(targetIndex + (placement === "after" ? 1 : 0), 0, source);
  return next;
}

export default function LogoList({
  logos,
  onEditComplete,
  onDeleted,
  onMoved,
}: {
  logos: AdminLogo[] | undefined;
  onEditComplete: (saved: boolean) => void;
  onDeleted: () => void;
  onMoved: () => void;
}) {
  const remove = useMutation(api.brandLogos.remove);
  const move = useMutation(api.brandLogos.move);
  const [pending, setPending] = useState<
    ({ kind: "move" } & Move) | { id: LogoId; kind: "delete" } | null
  >(null);
  const [feedback, setFeedback] = useState<{ id: LogoId; text: string } | null>(
    null,
  );
  const [dragging, setDragging] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const busy = pending !== null || dragging;
  const visibleLogos =
    logos && pending?.kind === "move" ? applyMove(logos, pending) : logos;
  const reorderable = (visibleLogos?.length ?? 0) > 1;

  async function moveLogo(
    id: LogoId,
    targetId: LogoId,
    button?: HTMLButtonElement,
  ) {
    if (pending || id === targetId || !logos) return;
    const sourceIndex = logos.findIndex((logo) => logo.id === id);
    const targetIndex = logos.findIndex((logo) => logo.id === targetId);
    if (sourceIndex === -1 || targetIndex === -1) return;

    const restoreFocus = button && document.activeElement === button;
    const placement = sourceIndex < targetIndex ? "after" : "before";
    setPending({ id, targetId, placement, kind: "move" });
    setFeedback(null);
    try {
      const moved = await move({
        id,
        targetId,
        placement,
      });
      if (moved) onMoved();
    } catch (error) {
      setFeedback({
        id,
        text:
          error instanceof ConvexError && typeof error.data === "string"
            ? error.data
            : "Could not change the logo order. Please try again.",
      });
    } finally {
      setPending(null);
      if (restoreFocus) {
        requestAnimationFrame(() => {
          if (button.isConnected && document.activeElement === document.body)
            button.focus({ preventScroll: true });
        });
      }
    }
  }

  async function deleteLogo(logo: AdminLogo) {
    const name = logo.label || logo.alt || "this logo";
    if (busy || !window.confirm(`Delete ${name} permanently from Tech Finds?`))
      return;
    setPending({ id: logo.id, kind: "delete" });
    setFeedback(null);
    try {
      await remove({ id: logo.id });
      onDeleted();
      heading.current?.focus();
    } catch {
      setFeedback({
        id: logo.id,
        text: "Could not delete the logo. Please try again.",
      });
    } finally {
      setPending(null);
    }
  }

  return (
    <Card className={dashboardCardClass}>
      <CardHeader>
        <h2 ref={heading} tabIndex={-1} className="text-xl font-semibold">
          Current logos
        </h2>
        {reorderable && (
          <p className="text-sm text-gray-600">
            Drag by the handle or use the arrows to change the order.
          </p>
        )}
      </CardHeader>
      <CardContent>
        {visibleLogos === undefined ? (
          <p>Loading logos…</p>
        ) : visibleLogos.length === 0 ? (
          <p>No logos yet.</p>
        ) : (
          <SortableList
            ids={visibleLogos.map((logo) => logo.id)}
            layout="grid"
            className="grid gap-3 sm:grid-cols-2"
            onDragChange={setDragging}
            onMove={(id, targetId) => void moveLogo(id, targetId)}
          >
            {visibleLogos.map((logo, index) => {
              const name = logo.label || logo.alt || "Untitled logo";
              return (
                <LogoCard
                  key={logo.id}
                  logo={logo}
                  name={name}
                  reorderable={reorderable}
                  pending={pending !== null}
                >
                  <LogoCardActions
                    logo={logo}
                    name={name}
                    disabled={busy}
                    deleting={
                      pending?.kind === "delete" && pending.id === logo.id
                    }
                    error={feedback?.id === logo.id ? feedback.text : undefined}
                    reorder={
                      reorderable
                        ? {
                            previousId: visibleLogos[index - 1]?.id,
                            nextId: visibleLogos[index + 1]?.id,
                            onMove: (targetId, button) =>
                              void moveLogo(logo.id, targetId, button),
                          }
                        : undefined
                    }
                    onEditComplete={onEditComplete}
                    onDelete={() => void deleteLogo(logo)}
                  />
                </LogoCard>
              );
            })}
          </SortableList>
        )}
      </CardContent>
    </Card>
  );
}
