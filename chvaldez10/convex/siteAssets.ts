import { ConvexError, v } from "convex/values";
import { api, internal } from "./_generated/api";
import {
  action,
  internalAction,
  internalMutation,
  mutation,
  query,
  type ActionCtx,
  type QueryCtx,
} from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { hasValidPdfHeader } from "../src/lib/pdf";
import { requireOwner } from "./permissions";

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

const resumeVersion = v.union(v.id("_storage"), v.null());

export const startResumeUpload = mutation({
  args: {},
  returns: v.object({ url: v.string(), expectedStorageId: resumeVersion }),
  handler: async (ctx) => {
    await requireOwner(ctx);
    const asset = await getResumeAsset(ctx);
    return {
      url: await ctx.storage.generateUploadUrl(),
      expectedStorageId: asset?.storageId ?? null,
    };
  },
});

async function validateAndSaveResume(
  ctx: ActionCtx,
  storageId: Id<"_storage">,
  expectedStorageId?: Id<"_storage"> | null,
): Promise<null> {
  const file = await ctx.storage.get(storageId);
  if (
    !file ||
    file.type !== "application/pdf" ||
    !(await hasValidPdfHeader(file))
  ) {
    throw new ConvexError("Choose a valid PDF up to 10 MiB.");
  }
  return ctx.runMutation(internal.siteAssets.saveResumePointer, {
    storageId,
    expectedStorageId,
  });
}

export const setResume = internalAction({
  args: { storageId: v.id("_storage") },
  returns: v.null(),
  handler: (ctx, { storageId }): Promise<null> =>
    validateAndSaveResume(ctx, storageId),
});

export const publishResume = action({
  args: { storageId: v.id("_storage"), expectedStorageId: resumeVersion },
  returns: v.null(),
  handler: async (ctx, { storageId, expectedStorageId }): Promise<null> => {
    if (!(await ctx.runQuery(api.admin.current, {}))) {
      throw new ConvexError("Dashboard access required.");
    }
    return validateAndSaveResume(ctx, storageId, expectedStorageId);
  },
});

export const saveResumePointer = internalMutation({
  args: {
    storageId: v.id("_storage"),
    expectedStorageId: v.optional(resumeVersion),
  },
  returns: v.null(),
  handler: async (ctx, { storageId, expectedStorageId }) => {
    if (!(await ctx.db.system.get("_storage", storageId)))
      throw new ConvexError("The uploaded PDF is no longer available.");

    const existing = await getResumeAsset(ctx);
    if (existing?.storageId === storageId) return null;
    if (
      expectedStorageId !== undefined &&
      (existing?.storageId ?? null) !== expectedStorageId
    ) {
      throw new ConvexError(
        "Another résumé was published. Review the current résumé before trying again.",
      );
    }
    if (existing) await ctx.db.patch("siteAssets", existing._id, { storageId });
    else await ctx.db.insert("siteAssets", { name: "resume", storageId });
    return null;
  },
});
