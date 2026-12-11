import { CanvasTexture, SRGBColorSpace, Texture } from "three";

function textureSurface(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("The venue texture surface could not load.");
  return { canvas, context };
}

export function venueTexture(image: HTMLImageElement) {
  // The poster is already an optimized WebP at a fixed resolution.
  const texture = new Texture(image);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

export function readerGlowTexture() {
  const { canvas, context } = textureSurface(64, 64);
  const light = context.createRadialGradient(32, 32, 1, 32, 32, 32);
  light.addColorStop(0, "rgba(255, 255, 255, 0.97)");
  light.addColorStop(0.3, "rgba(255, 255, 255, 0.77)");
  light.addColorStop(1, "rgba(255, 255, 255, 0)");
  context.fillStyle = light;
  context.fillRect(0, 0, 64, 64);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
