"use client";

import { useEffect, useRef, useState } from "react";
import type { PercentCrop } from "react-image-crop";
import { Button } from "@/components/ui/buttons/button";
import LogoImage from "@/components/ui/LogoImage";
import {
  IMAGE_TYPES,
  isSupportedImage,
  unsupportedImageMessage,
} from "@/lib/images/upload.client";
import type { AdminLogo } from "@/types/media";
import DashboardField from "../DashboardField";
import LogoCropEditor from "./LogoCropEditor";

type ImageSelection = {
  file: File;
  objectUrl: string | null;
  crop?: { file: File; objectUrl: string; area: PercentCrop };
};

function useObjectUrlCleanup(url: string | null | undefined) {
  useEffect(() => {
    if (url) return () => URL.revokeObjectURL(url);
  }, [url]);
}

export function useLogoImage(resetImage: () => void) {
  const [selection, setSelection] = useState<ImageSelection | null>(null);
  const [cropping, setCropping] = useState(false);
  const cropButton = useRef<HTMLButtonElement>(null);

  useObjectUrlCleanup(selection?.objectUrl);
  useObjectUrlCleanup(selection?.crop?.objectUrl);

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

  return {
    selection,
    cropping,
    setCropping,
    cropButton,
    chooseImage,
    applyCrop,
    closeCrop,
    useOriginal,
    reset() {
      setSelection(null);
      setCropping(false);
    },
  };
}

export default function LogoImageField({
  logo,
  picker,
}: {
  logo?: AdminLogo;
  picker: ReturnType<typeof useLogoImage>;
}) {
  const {
    selection,
    cropping,
    cropButton,
    setCropping,
    chooseImage,
    applyCrop,
    closeCrop,
    useOriginal,
  } = picker;
  const objectUrl = selection?.objectUrl;
  const croppedUrl = selection?.crop?.objectUrl;
  const previewUrl = croppedUrl ?? objectUrl;
  const previewKind = croppedUrl
    ? "Cropped"
    : objectUrl
      ? "Selected"
      : "Current";

  return (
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
          <div className="flex items-center gap-3 rounded-md border border-orange-200 bg-brand-cream p-2">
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
  );
}
