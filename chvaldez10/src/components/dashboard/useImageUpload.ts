"use client";

import { useRef } from "react";
import { useAction } from "convex/react";
import { api } from "@convex/_generated/api";
import { uploadImageFile } from "@/lib/images/upload.client";

const uploadReuseMs = 14 * 60 * 1000;

export function useImageUpload() {
  const requestUpload = useAction(api.images.requestUpload);
  const uploaded = useRef<{ imageId: string; expiresAt: number } | null>(null);

  function resetUpload() {
    uploaded.current = null;
  }

  async function upload(file: File) {
    if (uploaded.current && uploaded.current.expiresAt > Date.now())
      return uploaded.current.imageId;

    resetUpload();
    const issuedAt = Date.now();
    const ticket = await requestUpload({ filename: file.name });
    await uploadImageFile(file, ticket.uploadURL);
    uploaded.current = {
      imageId: ticket.imageId,
      expiresAt: issuedAt + uploadReuseMs,
    };
    return ticket.imageId;
  }

  return { upload, resetUpload, hasUpload: () => uploaded.current !== null };
}
