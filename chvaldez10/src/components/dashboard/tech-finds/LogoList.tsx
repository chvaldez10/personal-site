"use client";

import { useRef, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@convex/_generated/api";
import { Button } from "@/components/ui/buttons/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import LogoImage from "@/components/ui/LogoImage";
import type { AdminLogo } from "@/types/media";
import { EditLogoDialog } from "./LogoUploadForm";

export default function LogoList({
  logos,
  onEditComplete,
  onDeleted,
}: {
  logos: AdminLogo[] | undefined;
  onEditComplete: (saved: boolean) => void;
  onDeleted: () => void;
}) {
  const remove = useMutation(api.brandLogos.remove);
  const [pendingId, setPendingId] = useState<AdminLogo["id"] | null>(null);
  const [failedDeleteId, setFailedDeleteId] = useState<AdminLogo["id"] | null>(
    null,
  );
  const heading = useRef<HTMLHeadingElement>(null);

  async function deleteLogo(logo: AdminLogo) {
    const name = logo.label || logo.alt || "this logo";
    if (
      pendingId ||
      !window.confirm(`Delete ${name} permanently from Tech Finds?`)
    )
      return;
    setPendingId(logo.id);
    setFailedDeleteId(null);
    try {
      await remove({ id: logo.id });
      onDeleted();
      heading.current?.focus();
    } catch {
      setFailedDeleteId(logo.id);
    } finally {
      setPendingId(null);
    }
  }

  return (
    <Card className="border-orange-200 bg-white text-gray-950">
      <CardHeader>
        <h2 ref={heading} tabIndex={-1} className="text-xl font-semibold">
          Current logos
        </h2>
      </CardHeader>
      <CardContent>
        {logos === undefined ? (
          <p>Loading logos…</p>
        ) : logos.length === 0 ? (
          <p>No logos yet.</p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {logos.map((logo) => (
              <li
                key={logo.id}
                className="flex min-w-0 flex-col justify-between gap-3 rounded-md border border-orange-200 bg-[#fffbf5] p-3"
              >
                <div className="flex items-start gap-3">
                  <LogoImage src={logo.src} alt={logo.alt} />
                  <div className="min-w-0 [overflow-wrap:anywhere]">
                    <p className="font-medium">
                      {logo.label || logo.alt || "Untitled logo"}
                    </p>
                    <p className="text-xs text-gray-600">
                      {logo.active === false
                        ? "Hidden"
                        : "Visible on the home page"}
                    </p>
                    <p className="mt-1 text-sm text-gray-700">
                      {logo.description}
                    </p>
                  </div>
                </div>
                <div>
                  <div className="flex flex-wrap gap-2">
                    <EditLogoDialog
                      logo={logo}
                      disabled={pendingId !== null}
                      onComplete={onEditComplete}
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      disabled={pendingId !== null}
                      aria-label={`Delete ${logo.label || logo.alt || "logo"}`}
                      onClick={() => void deleteLogo(logo)}
                    >
                      {pendingId === logo.id ? "Deleting…" : "Delete"}
                    </Button>
                  </div>
                  <output className="block text-sm text-red-700 not-empty:mt-2">
                    {failedDeleteId === logo.id
                      ? "Could not delete the logo. Please try again."
                      : ""}
                  </output>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
