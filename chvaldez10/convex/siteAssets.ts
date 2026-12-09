import { ConvexError, v } from "convex/values";
import { internal } from "./_generated/api";
import {
  internalAction,
  internalMutation,
  query,
  type QueryCtx,
} from "./_generated/server";
import { MAX_PDF_BYTES } from "../src/lib/pdf";

function getResumeAsset(ctx: Pick<QueryCtx, "db">) {
  return ctx.db
    .query("siteAssets")
    .withIndex("by_name", (q) => q.eq("name", "resume"))
    .unique();
}

export const resume = query({
  args: {},
  returns: v.union(v.string(), v.null()),
  handler: async (ctx) => {
    const asset = await getResumeAsset(ctx);
    if (!asset) return null;
    const metadata = await ctx.db.system.get("_storage", asset.storageId);
    if (!metadata || metadata.contentType !== "application/pdf") return null;
    return ctx.storage.getUrl(asset.storageId);
  },
});

export const prepareResumeUpload = internalMutation({
  args: {},
  returns: v.string(),
  handler: (ctx) => ctx.storage.generateUploadUrl(),
});

export const setResume = internalAction({
  args: { storageId: v.id("_storage") },
  returns: v.null(),
  handler: async (ctx, { storageId }): Promise<null> => {
    const file = await ctx.storage.get(storageId);
    if (
      !file ||
      file.type !== "application/pdf" ||
      file.size > MAX_PDF_BYTES ||
      (await file.slice(0, 5).text()) !== "%PDF-"
    ) {
      throw new ConvexError("Choose a valid PDF up to 10 MiB.");
    }
    return ctx.runMutation(internal.siteAssets.saveResumePointer, {
      storageId,
    });
  },
});

export const saveResumePointer = internalMutation({
  args: { storageId: v.id("_storage") },
  returns: v.null(),
  handler: async (ctx, { storageId }) => {
    if (!(await ctx.db.system.get("_storage", storageId)))
      throw new ConvexError("The uploaded PDF is no longer available.");

    const existing = await getResumeAsset(ctx);
    if (existing) await ctx.db.patch("siteAssets", existing._id, { storageId });
    else await ctx.db.insert("siteAssets", { name: "resume", storageId });
    return null;
  },
});
