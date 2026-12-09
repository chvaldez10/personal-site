"use client";

import { useRef, useState, type SubmitEvent } from "react";
import { useAction, useMutation } from "convex/react";
import { ConvexError } from "convex/values";
import { api } from "@convex/_generated/api";
import {
  isSupportedImage,
  unsupportedImageMessage,
  uploadImageFile,
} from "@/lib/images/upload.client";
import { logoEditSchema, logoUploadSchema } from "@/lib/validation/logoUpload";
import type { AdminLogo } from "@/types/media";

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

export function useLogoUpload(logo?: AdminLogo, onSaved?: () => void) {
  const requestUpload = useAction(api.images.requestUpload);
  const completeUpload = useAction(api.images.completeUpload);
  const replaceLogo = useAction(api.images.replaceLogo);
  const updateLogo = useMutation(api.brandLogos.update);
  const uploaded = useRef<{ imageId: string; expiresAt: number } | null>(null);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{
    text: string;
    error: boolean;
  } | null>(null);

  function resetImage() {
    uploaded.current = null;
    setFeedback(null);
  }

  async function upload(file: File) {
    // Keep the verified ticket available when saving fails after the upload.
    if (uploaded.current && uploaded.current.expiresAt > Date.now())
      return uploaded.current.imageId;

    uploaded.current = null;
    const issuedAt = Date.now();
    const ticket = await requestUpload({ filename: file.name });
    await uploadImageFile(file, ticket.uploadURL);
    uploaded.current = {
      imageId: ticket.imageId,
      expiresAt: issuedAt + 14 * 60 * 1000,
    };
    return ticket.imageId;
  }

  async function submit(
    event: SubmitEvent<HTMLFormElement>,
    croppedImage?: File,
  ) {
    event.preventDefault();
    if (pending) return;
    setFeedback(null);
    const form = event.currentTarget;
    const values = new FormData(form);
    const image = values.get("image");
    const file =
      croppedImage ?? (image instanceof File && image.size ? image : null);
    if (!file && !logo) {
      setFeedback({ text: "Choose an image.", error: true });
      return;
    }
    if (file && !isSupportedImage(file)) {
      setFeedback({ text: unsupportedImageMessage, error: true });
      return;
    }
    setPending(true);
    try {
      if (logo) {
        const changed = changedDetails(values, logo);
        const parsed = logoEditSchema.safeParse(changed);
        if (!parsed.success) {
          setFeedback({ text: parsed.error.issues[0].message, error: true });
          return;
        }
        const { referralLink, ...details } = parsed.data;
        const changes = {
          ...details,
          ...("referralLink" in changed
            ? { referralLink: referralLink ?? "" }
            : {}),
        };
        if (file) {
          await replaceLogo({
            id: logo.id,
            imageId: await upload(file),
            changes,
          });
        } else if (Object.keys(changes).length) {
          await updateLogo({ id: logo.id, changes });
        }
      } else if (file) {
        const parsed = logoUploadSchema.safeParse(Object.fromEntries(values));
        if (!parsed.success) {
          setFeedback({ text: parsed.error.issues[0].message, error: true });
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
      uploaded.current = null;
      setFeedback({
        text: logo ? "Logo updated." : "Logo added.",
        error: false,
      });
      onSaved?.();
    } catch (error) {
      setFeedback({
        text:
          error instanceof ConvexError && typeof error.data === "string"
            ? error.data
            : uploaded.current
              ? "The image uploaded, but its details could not be saved. Try again to finish saving."
              : logo
                ? "Could not update the logo. Please try again."
                : "The image could not be uploaded. Please try again.",
        error: true,
      });
    } finally {
      setPending(false);
    }
  }
  return { pending, feedback, submit, resetImage };
}
