import { v, ConvexError } from "convex/values";
import {
  internalMutation,
  internalQuery,
  type MutationCtx,
  type QueryCtx,
} from "./_generated/server";
import { requireOwner } from "./permissions";
import { logoChanges, logoPatch } from "./brandLogos";

export async function ownerUpload(
  ctx: QueryCtx | MutationCtx,
  imageId: string,
) {
  const owner = await requireOwner(ctx);
  const pending = await ctx.db
    .query("pendingImages")
    .withIndex("by_imageId", (q) => q.eq("imageId", imageId))
    .unique();
  if (!pending || pending.ownerId !== owner._id)
    throw new ConvexError("Upload not found.");
  if (pending.logoId && !(await ctx.db.get("brandLogos", pending.logoId)))
    throw new ConvexError("This logo no longer exists.");
  return pending;
}

export const remember = internalMutation({
  args: { imageId: v.string(), expiresAt: v.number() },
  returns: v.null(),
  handler: async (ctx, args) => {
    const owner = await requireOwner(ctx);
    await ctx.db.insert("pendingImages", { ...args, ownerId: owner._id });
    return null;
  },
});
export const pending = internalQuery({
  args: { imageId: v.string() },
  returns: v.object({
    expiresAt: v.number(),
    logoId: v.union(v.id("brandLogos"), v.null()),
  }),
  handler: async (ctx, args) => {
    const pending = await ownerUpload(ctx, args.imageId);
    return { expiresAt: pending.expiresAt, logoId: pending.logoId ?? null };
  },
});
export const verifyGroupLogo = internalMutation({
  args: { imageId: v.string(), src: v.string() },
  returns: v.null(),
  handler: async (ctx, { imageId, src }) => {
    const pending = await ownerUpload(ctx, imageId);
    if (pending.expiresAt < Date.now())
      throw new ConvexError("Upload expired. Please choose the file again.");
    await ctx.db.patch("pendingImages", pending._id, { verifiedLogoUrl: src });
    return null;
  },
});

export const complete = internalMutation({
  args: {
    imageId: v.string(),
    src: v.string(),
    label: v.string(),
    alt: v.string(),
    description: v.string(),
    referralLink: v.optional(v.string()),
  },
  returns: v.id("brandLogos"),
  handler: async (ctx, args) => {
    const pending = await ownerUpload(ctx, args.imageId);
    if (pending.logoId) return pending.logoId;
    if (pending.expiresAt < Date.now())
      throw new ConvexError("Upload expired. Please choose the file again.");
    const latest = await ctx.db
      .query("brandLogos")
      .withIndex("by_sortOrder")
      .order("desc")
      .first();
    const now = new Date().toISOString();
    const logoId = await ctx.db.insert("brandLogos", {
      sortOrder: (latest?.sortOrder ?? -1) + 1,
      alt: args.alt,
      label: args.label,
      description: args.description,
      src: args.src,
      cloudflareImageId: args.imageId,
      active: true,
      referral_link: args.referralLink ?? null,
      created: now,
      updated: now,
    });
    await ctx.db.patch("pendingImages", pending._id, { logoId });
    return logoId;
  },
});

export const replaceLogo = internalMutation({
  args: {
    id: v.id("brandLogos"),
    imageId: v.string(),
    src: v.string(),
    changes: logoChanges,
  },
  returns: v.null(),
  handler: async (ctx, { id, imageId, src, changes }) => {
    const pending = await ownerUpload(ctx, imageId);
    const logo = await ctx.db.get("brandLogos", id);
    if (!logo) throw new ConvexError("This logo no longer exists.");
    if (pending.logoId) {
      if (pending.logoId !== id)
        throw new ConvexError("This upload belongs to another logo.");
      if (logo.cloudflareImageId !== imageId)
        throw new ConvexError("This logo has a newer image. Reopen it to edit.");
      if (Object.keys(changes).length)
        await ctx.db.patch("brandLogos", id, logoPatch(changes));
      return null;
    }
    if (pending.expiresAt < Date.now())
      throw new ConvexError("Upload expired. Please choose the file again.");

    await ctx.db.patch("brandLogos", id, {
      ...logoPatch(changes),
      src,
      cloudflareImageId: imageId,
    });
    await ctx.db.patch("pendingImages", pending._id, { logoId: id });
    return null;
  },
});

export const cleanupExpired = internalMutation({
  args: {},
  returns: v.null(),
  handler: async (ctx) => {
    const rows = await ctx.db.query("pendingImages").order("asc").take(200);
    const now = Date.now();
    for (const row of rows) {
      if (row.expiresAt < now) await ctx.db.delete("pendingImages", row._id);
    }
    return null;
  },
});
