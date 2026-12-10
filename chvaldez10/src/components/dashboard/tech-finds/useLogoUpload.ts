"use client";

import { useState, type SubmitEvent } from "react";
import { useAction, useMutation } from "convex/react";
import { ConvexError } from "convex/values";
import { api } from "@convex/_generated/api";
import {
  getImageFile,
  isSupportedImage,
  unsupportedImageMessage,
} from "@/lib/images/upload.client";
import { logoEditSchema, logoUploadSchema } from "@/lib/validation/logoUpload";
import type { AdminLogo } from "@/types/media";
import { useImageUpload } from "../useImageUpload";

const detailFields = ["label", "alt", "description", "referralLink"] as const;

function formText(value: string, field: (typeof detailFields)[number]) {
  return field === "description"
    ? value.replace(/\r\n?/g, "\n")
    : value.replace(/[\r\n]/g, "");
}

function changedDetails(values: FormData, logo: AdminLogo) {
  const original = {
    label: logo.label ?? "",
    alt: logo.alt,
    description: logo.description,
    referralLink: logo.referral_link ?? "",
  };
  const active = values.has("active");
  return {
    ...Object.fromEntries(
      detailFields
        .map((field) => [field, String(values.get(field) ?? "")] as const)
        .filter(
          ([field, value]) =>
            formText(value, field) !== formText(original[field], field),
        ),
    ),
    ...(active !== (logo.active !== false) ? { active } : {}),
  };
}

export function useLogoUpload(
  logo?: AdminLogo,
  onComplete?: (saved: boolean) => void,
) {
  const { upload, resetUpload, hasUpload } = useImageUpload();
  const completeUpload = useAction(api.images.completeUpload);
  const replaceLogo = useAction(api.images.replaceLogo);
  const updateLogo = useMutation(api.brandLogos.update);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function resetImage() {
    resetUpload();
    setError(null);
  }

  async function submit(
    event: SubmitEvent<HTMLFormElement>,
    croppedImage?: File,
  ) {
    event.preventDefault();
    if (pending) return;
    setError(null);
    const form = event.currentTarget;
    const values = new FormData(form);
    const file = croppedImage ?? getImageFile(values, "image");
    if (!file && !logo) {
      setError("Choose an image.");
      return;
    }
    if (file && !isSupportedImage(file)) {
      setError(unsupportedImageMessage);
      return;
    }
    setPending(true);
    try {
      if (logo) {
        const changed = changedDetails(values, logo);
        const parsed = logoEditSchema.safeParse(changed);
        if (!parsed.success) {
          setError(parsed.error.issues[0].message);
          return;
        }
        const { referralLink, ...details } = parsed.data;
        const changes = {
          ...details,
          ...("referralLink" in changed
            ? { referralLink: referralLink ?? "" }
            : {}),
        };
        if (!file && !Object.keys(changes).length) {
          onComplete?.(false);
          return;
        }
        if (file) {
          await replaceLogo({
            id: logo.id,
            imageId: await upload(file),
            changes,
          });
        } else {
          await updateLogo({ id: logo.id, changes });
        }
      } else if (file) {
        const parsed = logoUploadSchema.safeParse(Object.fromEntries(values));
        if (!parsed.success) {
          setError(parsed.error.issues[0].message);
          return;
        }
        const { referralLink, ...details } = parsed.data;
        await completeUpload({
          imageId: await upload(file),
          ...details,
          ...(referralLink ? { referralLink } : {}),
        });
      }
      form.reset();
      resetUpload();
      onComplete?.(true);
    } catch (error) {
      setError(
        error instanceof ConvexError && typeof error.data === "string"
          ? error.data
          : hasUpload()
            ? "The image uploaded, but its details could not be saved. Try again to finish saving."
            : logo
              ? "Could not update the logo. Please try again."
              : "The image could not be uploaded. Please try again.",
      );
    } finally {
      setPending(false);
    }
  }
  return { pending, error, submit, resetImage };
}
