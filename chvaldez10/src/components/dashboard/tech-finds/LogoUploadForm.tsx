"use client";

import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/buttons/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { AdminLogo } from "@/types/media";
import {
  dashboardCardClass,
  dashboardFieldClass as fieldClass,
} from "../formStyles";
import EditorToggle from "../EditorToggle";
import DashboardField from "../DashboardField";
import LogoImageField, { useLogoImage } from "../logos/LogoImageField";
import { useLogoUpload } from "./useLogoUpload";

function LogoForm({
  logo,
  titleId,
  onCancel,
  form,
}: {
  logo?: AdminLogo;
  titleId?: string;
  onCancel?: () => void;
  form: ReturnType<typeof useLogoUpload>;
}) {
  const { pending, error, submit, resetImage } = form;
  const picker = useLogoImage(resetImage);
  const descriptionId = useId();
  const activeId = useId();
  const submitLabel = logo ? "Save changes" : "Upload logo";
  const pendingLabel = logo ? "Saving…" : "Uploading…";

  return (
    <form
      onSubmit={(event) => {
        if (picker.cropping) event.preventDefault();
        else void submit(event, picker.selection?.crop?.file);
      }}
      onReset={picker.reset}
      aria-busy={pending}
      aria-labelledby={titleId}
    >
      <fieldset disabled={pending} className="space-y-4">
        <LogoImageField
          required={!logo}
          label={logo ? "Replace image (optional)" : "Image"}
          logo={logo}
          picker={picker}
        />
        <DashboardField
          label="Label"
          name="label"
          defaultValue={logo?.label ?? ""}
          required={!logo}
          maxLength={120}
        />
        <DashboardField
          label="Image description"
          name="alt"
          defaultValue={logo?.alt}
          required={!logo}
          maxLength={250}
        />
        <div>
          <Label htmlFor={descriptionId}>Details</Label>
          <Textarea
            id={descriptionId}
            name="description"
            defaultValue={logo?.description}
            required={!logo}
            maxLength={2000}
            className={`${fieldClass} min-h-24 p-2 text-sm focus-visible:outline-hidden focus-visible:ring-1`}
          />
        </div>
        <DashboardField
          label="Website link (optional)"
          name="referralLink"
          type={logo ? "text" : "url"}
          inputMode="url"
          defaultValue={logo?.referral_link ?? ""}
          maxLength={2048}
          placeholder="https://example.com"
        />
        {logo && (
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id={activeId}
              name="active"
              defaultChecked={logo.active !== false}
              className="size-4 accent-orange-700"
            />
            <Label htmlFor={activeId}>Show on the home page</Label>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={picker.cropping}>
            {pending ? pendingLabel : submitLabel}
          </Button>
          {onCancel && (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          )}
        </div>
      </fieldset>
      <p
        aria-live="polite"
        aria-atomic="true"
        className="text-sm text-red-700 not-empty:mt-4"
      >
        {error}
      </p>
    </form>
  );
}

export default function LogoUploadForm({ onAdded }: { onAdded: () => void }) {
  const [adding, setAdding] = useState(false);
  const form = useLogoUpload(undefined, () => {
    setAdding(false);
    onAdded();
  });
  return (
    <div className="space-y-5">
      <EditorToggle
        label="Add logo"
        controls="logo-form"
        open={adding}
        disabled={form.pending}
        onToggle={() => setAdding(!adding)}
      />
      <Card id="logo-form" hidden={!adding} className={dashboardCardClass}>
        <CardHeader>
          <h2 id="add-logo-title" className="text-xl font-semibold">
            Add a logo
          </h2>
        </CardHeader>
        <CardContent>
          <LogoForm titleId="add-logo-title" form={form} />
        </CardContent>
      </Card>
    </div>
  );
}

export function EditLogoDialog({
  logo,
  disabled,
  onComplete,
}: {
  logo: AdminLogo;
  disabled: boolean;
  onComplete: (saved: boolean) => void;
}) {
  const [draft, setDraft] = useState<AdminLogo | null>(null);
  const completedEdit = useRef<boolean | null>(null);
  const form = useLogoUpload(draft ?? logo, (saved) => {
    completedEdit.current = saved;
    setDraft(null);
  });

  function announceCompletedEdit() {
    const saved = completedEdit.current;
    if (saved === null) return;
    completedEdit.current = null;
    onComplete(saved);
  }

  function changeOpen(open: boolean) {
    if (form.pending) return;
    form.resetImage();
    setDraft(open ? logo : null);
  }

  return (
    <Dialog open={draft !== null} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={disabled}
          aria-label={`Edit ${logo.label || logo.alt || "logo"}`}
        >
          Edit
        </Button>
      </DialogTrigger>
      <DialogContent
        onCloseAutoFocus={announceCompletedEdit}
        className="max-h-[calc(100svh_-_2rem)] w-[calc(100%_-_2rem)] overflow-y-auto rounded-lg border-orange-200 bg-card"
      >
        <DialogHeader>
          <DialogTitle>Edit {draft?.label || draft?.alt || "logo"}</DialogTitle>
          <DialogDescription>
            Update this entry in Tech Finds.
          </DialogDescription>
        </DialogHeader>
        {draft && (
          <LogoForm
            logo={draft}
            form={form}
            onCancel={() => changeOpen(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
