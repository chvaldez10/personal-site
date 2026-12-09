"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { PercentCrop } from "react-image-crop";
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
import LogoImage from "@/components/ui/LogoImage";
import {
  IMAGE_TYPES,
  isSupportedImage,
  unsupportedImageMessage,
} from "@/lib/images/upload.client";
import type { AdminLogo } from "@/types/media";
import { dashboardFieldClass as fieldClass } from "../formStyles";
import DashboardField from "../DashboardField";
import LogoCropEditor from "./LogoCropEditor";
import { useLogoUpload } from "./useLogoUpload";

type ImageSelection = {
  file: File;
  objectUrl: string | null;
  crop?: { file: File; objectUrl: string; area: PercentCrop };
};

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
  const [selection, setSelection] = useState<ImageSelection | null>(null);
  const [cropping, setCropping] = useState(false);
  const cropButton = useRef<HTMLButtonElement>(null);
  const descriptionId = useId();
  const activeId = useId();
  const submitLabel = logo ? "Save changes" : "Upload logo";
  const pendingLabel = logo ? "Saving…" : "Uploading…";
  const objectUrl = selection?.objectUrl;
  const croppedUrl = selection?.crop?.objectUrl;
  const previewUrl = croppedUrl ?? objectUrl;
  const previewKind = croppedUrl
    ? "Cropped"
    : objectUrl
      ? "Selected"
      : "Current";

  useEffect(() => {
    if (objectUrl) return () => URL.revokeObjectURL(objectUrl);
  }, [objectUrl]);

  useEffect(() => {
    if (croppedUrl) return () => URL.revokeObjectURL(croppedUrl);
  }, [croppedUrl]);

  function chooseImage(file: File | undefined) {
    resetImage();
    setCropping(false);
    setSelection(
      file
        ? {
            file,
            objectUrl:
              file.size && isSupportedImage(file)
                ? URL.createObjectURL(file)
                : null,
          }
        : null,
    );
  }

  function focusCropButton() {
    requestAnimationFrame(() => cropButton.current?.focus());
  }

  function closeCrop() {
    setCropping(false);
    focusCropButton();
  }

  function applyCrop(file: File, area: PercentCrop) {
    if (!selection) return;
    setSelection({
      ...selection,
      crop: { file, objectUrl: URL.createObjectURL(file), area },
    });
    resetImage();
    closeCrop();
  }

  function useOriginal() {
    if (!selection) return;
    setSelection({ ...selection, crop: undefined });
    resetImage();
    focusCropButton();
  }

  return (
    <form
      onSubmit={(event) => {
        if (cropping) event.preventDefault();
        else void submit(event, selection?.crop?.file);
      }}
      onReset={() => {
        setSelection(null);
        setCropping(false);
      }}
      aria-busy={pending}
      aria-labelledby={titleId}
    >
      <fieldset disabled={pending} className="space-y-4">
        <div className="space-y-2">
          <DashboardField
            label={logo ? "Replace image (optional)" : "Image"}
            name="image"
            type="file"
            className="file:h-full"
            accept={IMAGE_TYPES.join(",")}
            onChange={(event) => chooseImage(event.currentTarget.files?.[0])}
            required={!logo}
          />
          {selection && !objectUrl && (
            <output className="block text-sm text-red-700">
              {unsupportedImageMessage}
            </output>
          )}
          {cropping && selection && objectUrl ? (
            <LogoCropEditor
              key={objectUrl}
              src={objectUrl}
              file={selection.file}
              area={selection.crop?.area}
              onApply={applyCrop}
              onCancel={closeCrop}
            />
          ) : (
            (previewUrl || (!selection && logo)) && (
              <div className="flex items-center gap-3 rounded-md border border-orange-200 bg-[#fffbf5] p-2">
                <div className="shrink-0 rounded-md bg-white p-1">
                  <LogoImage
                    src={logo?.src}
                    objectUrl={previewUrl ?? undefined}
                    alt={
                      objectUrl
                        ? `${previewKind} logo`
                        : logo?.alt || "Current logo"
                    }
                    size={64}
                  />
                </div>
                <div className="min-w-0 space-y-2">
                  <p className="text-sm text-gray-700">{previewKind} image</p>
                  {objectUrl && (
                    <div className="flex flex-wrap gap-2">
                      <Button
                        ref={cropButton}
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => setCropping(true)}
                      >
                        {croppedUrl ? "Adjust crop" : "Crop image"}
                      </Button>
                      {croppedUrl && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={useOriginal}
                        >
                          Use original
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )
          )}
        </div>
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
          <textarea
            id={descriptionId}
            name="description"
            defaultValue={logo?.description}
            required={!logo}
            maxLength={2000}
            className={`${fieldClass} min-h-24 w-full rounded-md border p-2 text-sm focus-visible:outline-hidden focus-visible:ring-1`}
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
          <Button type="submit" disabled={cropping}>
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
  const form = useLogoUpload(undefined, onAdded);
  return (
    <Card className="border-orange-200 bg-white text-gray-950">
      <CardHeader>
        <h2 id="add-logo-title" className="text-xl font-semibold">
          Add a logo
        </h2>
      </CardHeader>
      <CardContent>
        <LogoForm titleId="add-logo-title" form={form} />
      </CardContent>
    </Card>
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
        className="max-h-[calc(100svh_-_2rem)] w-[calc(100%_-_2rem)] overflow-y-auto rounded-lg border-orange-200 bg-white"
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
