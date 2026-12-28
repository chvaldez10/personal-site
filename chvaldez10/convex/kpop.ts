import { ConvexError, v } from "convex/values";
import {
  mutation,
  query,
  type MutationCtx,
  type QueryCtx,
} from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { ownerUpload } from "./imageRecords";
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
    (await orderedGroups(ctx))
      .filter((group) => !group.hidden)
      .map(
        ({ _id, name, songs, albumColor, albumPalette, logoUrl, sortOrder }) => ({
          _id,
          name,
          songs,
          albumColor,
          albumPalette,
          logoUrl,
          sortOrder,
        }),
      ),
});

export const listGroupsForOwner = query({
  args: {},
  handler: async (ctx) => {
    await requireOwner(ctx);
    return orderedGroups(ctx);
  },
});

export const setGroupHidden = mutation({
  args: { id: v.id("kpopGroups"), hidden: v.boolean() },
  handler: async (ctx, { id, hidden }) => {
    await requireOwner(ctx);
    await getGroup(ctx, id);
    await ctx.db.patch("kpopGroups", id, { hidden });
  },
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
  args: {
    id: v.optional(v.id("kpopGroups")),
    name: v.string(),
    expectedName: v.optional(v.string()),
    albumPalette: v.optional(v.union(v.array(v.string()), v.null())),
    albumColor: v.optional(v.union(v.string(), v.null())),
    logoImageId: v.optional(v.union(v.string(), v.null())),
  },
  handler: async (
    ctx,
    { id, name: value, expectedName, albumColor, albumPalette, logoImageId },
  ) => {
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
    // Omitted fields preserve artwork for older clients. Null restores the default.
    const artwork: {
      albumColor?: string;
      albumPalette?: string[];
      logoUrl?: string;
    } = {};
    if (albumPalette !== undefined) {
      if (
        albumPalette !== null &&
        (albumPalette.length < 3 ||
          albumPalette.length > 5 ||
          albumPalette.some((value) => !/^#[0-9a-f]{6}$/i.test(value)))
      )
        throw new ConvexError("Choose 3 to 5 six-digit hex colors.");
      artwork.albumPalette = albumPalette?.map((value) => value.toLowerCase());
      artwork.albumColor = undefined;
    } else if (albumColor !== undefined) {
      artwork.albumPalette = undefined;
      if (albumColor !== null && !/^#[0-9a-f]{6}$/i.test(albumColor))
        throw new ConvexError("Choose a six-digit hex color.");
      artwork.albumColor = albumColor?.toLowerCase();
    }
    if (logoImageId === null) artwork.logoUrl = undefined;
    else if (logoImageId !== undefined) {
      const upload = await ownerUpload(ctx, logoImageId);
      if (!upload.verifiedLogoUrl || upload.expiresAt < Date.now())
        throw new ConvexError(
          "Choose the logo file again to finish uploading.",
        );
      artwork.logoUrl = upload.verifiedLogoUrl;
    }
    if (id) {
      const current = await getGroup(ctx, id);
      if (expectedName !== undefined && current.name !== expectedName)
        throw new ConvexError(
          "This group was renamed. Reopen it to see the changes.",
        );
      await ctx.db.patch("kpopGroups", id, { name, nameKey, ...artwork });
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
      ...artwork,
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
