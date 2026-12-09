import type { PercentCrop } from "react-image-crop";

export async function cropImageFile(
  image: HTMLImageElement,
  file: File,
  crop: PercentCrop,
) {
  const { naturalWidth, naturalHeight } = image;
  const left = Math.round((crop.x / 100) * naturalWidth);
  const top = Math.round((crop.y / 100) * naturalHeight);
  const right = Math.min(
    naturalWidth,
    Math.round(((crop.x + crop.width) / 100) * naturalWidth),
  );
  const bottom = Math.min(
    naturalHeight,
    Math.round(((crop.y + crop.height) / 100) * naturalHeight),
  );
  const width = right - left;
  const height = bottom - top;
  if (width < 1 || height < 1) throw new Error("The crop is empty.");

  const scale = Math.min(1, 4096 / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable.");

  context.imageSmoothingQuality = "high";
  context.drawImage(
    image,
    left,
    top,
    width,
    height,
    0,
    0,
    canvas.width,
    canvas.height,
  );

  const format = ["image/jpeg", "image/webp"].includes(file.type)
    ? file.type
    : "image/png";
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, format, 0.95),
  );
  if (!blob) throw new Error("The crop could not be encoded.");
  const extension =
    blob.type === "image/jpeg" ? "jpg" : blob.type.split("/")[1];
  const suffix = `-cropped.${extension}`;
  const stem = file.name.replace(/\.[^.]+$/, "").slice(0, 255 - suffix.length);
  return new File([blob], stem + suffix, { type: blob.type });
}
