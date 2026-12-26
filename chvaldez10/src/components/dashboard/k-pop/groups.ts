import { ConvexError } from "convex/values";
import type { KpopGroup as Group } from "@/lib/kpop/album";
export type { Group };

export function songCount(group: Group) {
  return `${group.songs.length} ${group.songs.length === 1 ? "song" : "songs"}`;
}

export function actionError(error: unknown, fallback: string) {
  return error instanceof ConvexError && typeof error.data === "string"
    ? error.data
    : fallback;
}
