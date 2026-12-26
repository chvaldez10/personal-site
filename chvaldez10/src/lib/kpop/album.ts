import type { Doc } from "@convex/_generated/dataModel";

export type KpopGroup = Pick<
  Doc<"kpopGroups">,
  "_id" | "name" | "songs" | "albumColor" | "albumPalette" | "logoUrl"
>;

const albumColors = ["#ffb4da", "#c2afff", "#ffb39a"];

export function defaultAlbumColor(index: number) {
  return albumColors[index % albumColors.length];
}

export function albumPaint(colors: string[]) {
  const [light, base, shade, glow = light, disc = base] = colors;
  return { light, base, shade, glow, disc };
}
export type AlbumPaint = ReturnType<typeof albumPaint>;
