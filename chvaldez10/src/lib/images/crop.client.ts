import type { PercentCrop } from "react-image-crop";

export type LogoCrop = { bounds: PercentCrop; padding: number };

export const fullImage: PercentCrop = {
  unit: "%",
  x: 0,
  y: 0,
  width: 100,
  height: 100,
};

export function cropSize(
  source: { width: number; height: number },
  { bounds, padding }: LogoCrop,
  vector: boolean,
) {
  const width = (source.width * bounds.width) / 100;
  const height = (source.height * bounds.height) / 100;
  const scale = Math.min(
    1 + (2 * padding) / 100,
    4096 / Math.max(width, height),
  );
  const factor = vector ? 2048 / Math.max(width, height) : scale;
  return {
    width: Math.round(width * factor),
    height: Math.round(height * factor),
  };
}

// Draw the entire source through a clipping rectangle. Percentage-sized SVGs
// need an explicit destination size to rasterize at export resolution.
export function drawCrop(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  { bounds, padding }: LogoCrop,
) {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable.");
  const factor = 1 + (2 * padding) / 100;
  const w = canvas.width / factor,
    h = canvas.height / factor;
  const x = (canvas.width - w) / 2,
    y = (canvas.height - h) / 2;
  context.clearRect(0, 0, canvas.width, canvas.height);
  if (w < 1 || h < 1 || !bounds.width || !bounds.height) return;
  context.save();
  context.beginPath();
  context.rect(x, y, w, h);
  context.clip();
  context.imageSmoothingQuality = "high";
  context.drawImage(
    image,
    x - (w * bounds.x) / bounds.width,
    y - (h * bounds.y) / bounds.height,
    (w * 100) / bounds.width,
    (h * 100) / bounds.height,
  );
  context.restore();
}

export function trimTransparent(image: HTMLImageElement): PercentCrop | null {
  const canvas = document.createElement("canvas");
  const scale = 1024 / Math.max(image.naturalWidth, image.naturalHeight);
  const w = (canvas.width = Math.max(
    1,
    Math.round(image.naturalWidth * scale),
  ));
  const h = (canvas.height = Math.max(
    1,
    Math.round(image.naturalHeight * scale),
  ));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable.");
  context.drawImage(image, 0, 0, w, h);
  const pixels = context.getImageData(0, 0, w, h).data;
  let left = w,
    top = h,
    right = 0,
    bottom = 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (!pixels[(y * w + x) * 4 + 3]) continue;
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x + 1);
      bottom = Math.max(bottom, y + 1);
    }
  if (!right) return null;
  return {
    unit: "%",
    x: (100 * left) / w,
    y: (100 * top) / h,
    width: (100 * (right - left)) / w,
    height: (100 * (bottom - top)) / h,
  };
}

function hasVisiblePixels(canvas: HTMLCanvasElement) {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is unavailable.");
  // Avoid allocating a second full-size buffer for large uploads.
  for (let y = 0; y < canvas.height; y += 64) {
    const pixels = context.getImageData(
      0,
      y,
      canvas.width,
      Math.min(64, canvas.height - y),
    ).data;
    for (let i = 3; i < pixels.length; i += 4) if (pixels[i]) return true;
  }
  return false;
}

export async function cropImageFile(
  image: HTMLImageElement,
  file: File,
  crop: LogoCrop,
) {
  const { width, height } = cropSize(
    { width: image.naturalWidth, height: image.naturalHeight },
    crop,
    file.type === "image/svg+xml",
  );
  if (width < 1 || height < 1 || !Number.isFinite(width + height))
    throw new Error("The crop is empty.");
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  drawCrop(canvas, image, crop);
  if (!hasVisiblePixels(canvas)) return null;
  const format =
    !crop.padding && ["image/jpeg", "image/webp"].includes(file.type)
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
