import { CanvasTexture, SRGBColorSpace } from "three";

function textureSurface(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("The venue texture surface could not load.");
  return { canvas, context };
}

export function venueTexture(image: HTMLImageElement) {
  // A srcset image reports density-adjusted dimensions. Copy its decoded
  // pixels into a fixed-size surface before handing them to WebGL.
  const { canvas, context } = textureSurface(1672, 941);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function readerGlowTexture() {
  const { canvas, context } = textureSurface(64, 64);
  const light = context.createRadialGradient(32, 32, 1, 32, 32, 32);
  light.addColorStop(0, "rgba(194, 255, 216, 0.97)");
  light.addColorStop(0.3, "rgba(112, 255, 174, 0.77)");
  light.addColorStop(1, "rgba(35, 220, 110, 0)");
  context.fillStyle = light;
  context.fillRect(0, 0, 64, 64);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
