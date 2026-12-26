import { ConvexError, v } from "convex/values";
import {
  mutation,
  query,
  type MutationCtx,
  type QueryCtx,
} from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { requireOwner } from "./permissions";
import {
  itunesPreviewUrl,
  itunesStoreUrl,
  itunesTrack,
} from "../src/lib/itunes/track";

const maxGroups = 50;
const maxSongsPerGroup = 30;

function groupName(value: string) {
  const name = value.trim();
  if (!name || name.length > 100) {
    throw new ConvexError("Group name must be 1–100 characters.");
  }
  return name;
}

async function getGroup(ctx: MutationCtx, id: Id<"kpopGroups">) {
  const group = await ctx.db.get("kpopGroups", id);
  if (!group) throw new ConvexError("That group no longer exists.");
  return group;
}

async function orderedGroups(ctx: QueryCtx) {
  const groups = await ctx.db.query("kpopGroups").take(maxGroups);
  return groups.sort(
    (a, b) =>
      (a.sortOrder ?? Number.MAX_SAFE_INTEGER) -
        (b.sortOrder ?? Number.MAX_SAFE_INTEGER) ||
      a.name.localeCompare(b.name),
  );
}

export const listGroups = query({
  args: {},
  handler: async (ctx) =>
    (await orderedGroups(ctx)).map(({ _id, name, songs }) => ({
      _id,
      name,
      songs,
    })),
});

export const moveGroup = mutation({
  args: {
    id: v.id("kpopGroups"),
    targetId: v.id("kpopGroups"),
    placement: v.union(v.literal("before"), v.literal("after")),
  },
  handler: async (ctx, { id, targetId, placement }) => {
    await requireOwner(ctx);
    if (id === targetId) return;
    const groups = await orderedGroups(ctx);
    const source = groups.find((group) => group._id === id);
    const next = groups.filter((group) => group._id !== id);
    const target = next.findIndex((group) => group._id === targetId);
    if (!source || target === -1)
      throw new ConvexError("A group in this move no longer exists.");
    next.splice(target + (placement === "after" ? 1 : 0), 0, source);
    if (next.every((group, index) => group._id === groups[index]._id)) return;

    // The first move assigns positions to existing alphabetical records.
    for (const [sortOrder, group] of next.entries()) {
      if (group.sortOrder !== sortOrder)
        await ctx.db.patch("kpopGroups", group._id, { sortOrder });
    }
  },
});

export const saveGroup = mutation({
  args: { id: v.optional(v.id("kpopGroups")), name: v.string() },
  handler: async (ctx, { id, name: value }) => {
    await requireOwner(ctx);
    const name = groupName(value);
    const nameKey = name.toLowerCase();
    const existing = await ctx.db
      .query("kpopGroups")
      .withIndex("by_nameKey", (q) => q.eq("nameKey", nameKey))
      .unique();
    if (existing && existing._id !== id) {
      throw new ConvexError("A group with that name already exists.");
    }
    if (id) {
      await getGroup(ctx, id);
      await ctx.db.patch("kpopGroups", id, { name, nameKey });
      return id;
    }
    const groups = await ctx.db.query("kpopGroups").take(maxGroups);
    if (groups.length === maxGroups) {
      throw new ConvexError(`You can feature up to ${maxGroups} groups.`);
    }
    const last = Math.max(-1, ...groups.map((group) => group.sortOrder ?? -1));
    return ctx.db.insert("kpopGroups", {
      name,
      nameKey,
      songs: [],
      ...(last >= 0 ? { sortOrder: last + 1 } : {}),
    });
  },
});

export const removeGroup = mutation({
  args: { id: v.id("kpopGroups") },
  handler: async (ctx, { id }) => {
    await requireOwner(ctx);
    if (await ctx.db.get("kpopGroups", id))
      await ctx.db.delete("kpopGroups", id);
  },
});

export const addSong = mutation({
  args: { id: v.id("kpopGroups"), song: itunesTrack },
  handler: async (ctx, { id, song }) => {
    await requireOwner(ctx);
    const { songs } = await getGroup(ctx, id);
    if (
      !Number.isSafeInteger(song.trackId) ||
      song.trackId < 1 ||
      [song.title, song.artist].some(
        (value) => !value.trim() || value.length > 300,
      ) ||
      song.album.length > 300 ||
      song.previewUrl.length > 2048 ||
      !itunesPreviewUrl(song.previewUrl) ||
      song.storeUrl.length > 2048 ||
      !itunesStoreUrl(song.storeUrl, song.trackId)
    )
      throw new ConvexError("Choose a song with an available iTunes preview.");

    if (songs.some(({ trackId }) => trackId === song.trackId)) return;
    if (songs.length === maxSongsPerGroup) {
      throw new ConvexError(
        `You can feature up to ${maxSongsPerGroup} songs per group.`,
      );
    }
    await ctx.db.patch("kpopGroups", id, { songs: [...songs, song] });
  },
});

export const removeSong = mutation({
  args: { id: v.id("kpopGroups"), trackId: v.number() },
  handler: async (ctx, { id, trackId }) => {
    await requireOwner(ctx);
    const { songs } = await getGroup(ctx, id);
    await ctx.db.patch("kpopGroups", id, {
      songs: songs.filter((song) => song.trackId !== trackId),
    });
  },
});

export const moveSong = mutation({
  args: {
    id: v.id("kpopGroups"),
    trackId: v.number(),
    targetId: v.number(),
    placement: v.union(v.literal("before"), v.literal("after")),
  },
  handler: async (ctx, { id, trackId, targetId, placement }) => {
    await requireOwner(ctx);
    const { songs } = await getGroup(ctx, id);
    if (trackId === targetId) return;
    const source = songs.find((song) => song.trackId === trackId);
    const next = songs.filter((song) => song.trackId !== trackId);
    const target = next.findIndex((song) => song.trackId === targetId);
    if (!source || target === -1)
      throw new ConvexError("A song in this move no longer exists.");
    next.splice(target + (placement === "after" ? 1 : 0), 0, source);
    await ctx.db.patch("kpopGroups", id, { songs: next });
  },
});
