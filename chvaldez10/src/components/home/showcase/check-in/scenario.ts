export const venueImage = "/images/showcase/red-event-entrance.webp";
export const venuePanorama = "/images/showcase/red-event-panorama.webp";
export const scanDuration = 720;
export const entranceStepDuration = 170;
export const venueFov = 58;
export const venueDepth = 4;
export const entrance = { x: 0.722, y: 0.58 };

// Marker bounds in percentages from the top left of the entrance photograph.
export const floorArrows = [
  { left: 72.2, top: 58.7, width: 2.8, height: 2 },
  { left: 72.3, top: 51.4, width: 2.2, height: 1.6 },
  { left: 72.2, top: 43.6, width: 1.6, height: 1.2 },
] as const;

export type ScanState = "ready" | "scanning" | "admitted";
export type VenueView = { x: number; y: number };
export type VenueCamera = { target: VenueView; displayed: VenueView };

export function getVenueFraming(width: number, height: number) {
  const aspect = 16 / 9;
  const compactLandscape =
    width >= 544 && height <= 480 && width >= height * 1.5;
  const zoom = compactLandscape ? 1.16 : 1.035;
  const fit = Math.max(width / aspect, height);
  const frameWidth = fit * aspect * zoom;
  const frameHeight = fit * zoom;
  const phone = width <= 700;
  const position = phone ? 0.86 : width <= height * 1.25 ? 0.84 : 0.66;
  const centerX = (width - fit * aspect) * (position - 0.5) * zoom;

  return {
    centerX,
    frameWidth,
    frameHeight,
  };
}
