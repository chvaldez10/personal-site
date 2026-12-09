import { ConvexError, v, type Infer } from "convex/values";
import {
  paginationOptsValidator,
  paginationResultValidator,
} from "convex/server";
import { query, mutation } from "./_generated/server";
import { logoFields } from "./schema";
import type { Doc } from "./_generated/dataModel";
import { requireOwner } from "./permissions";
import type { QueryCtx } from "./_generated/server";
import { logoEditSchema } from "../src/lib/validation/logoUpload";

const dto = v.object({ id: v.string(), ...logoFields });
const adminDto = dto.extend({ id: v.id("brandLogos") });

export const logoChanges = v.object({
  label: v.optional(v.string()),
  alt: v.optional(v.string()),
  description: v.optional(v.string()),
  referralLink: v.optional(v.string()),
  active: v.optional(v.boolean()),
});

export function logoPatch(changes: Infer<typeof logoChanges>) {
  const result = logoEditSchema.safeParse(changes);
  if (!result.success) throw new ConvexError(result.error.issues[0].message);
  const { referralLink, ...details } = result.data;
  return {
    ...details,
    ...(changes.referralLink === undefined
      ? {}
      : { referral_link: referralLink ?? null }),
    updated: new Date().toISOString(),
  };
}
function logoDTO({
  _id,
  legacyId,
  alt,
  label,
  description,
  src,
  active,
  referral_link,
  created,
  updated,
}: Doc<"brandLogos">) {
  return {
    id: _id,
    legacyId,
    alt,
    label,
    description,
    src,
    active,
    referral_link,
    created,
    updated,
  };
}
async function readLogos(ctx: QueryCtx) {
  const rows = await ctx.db
    .query("brandLogos")
    .withIndex("by_sortOrder")
    .take(200);
  return rows.map(logoDTO);
}
export const list = query({
  args: {},
  returns: v.array(dto),
  handler: async (ctx) => {
    // Legacy null means visible, just like true. Inactive rows never occupy
    // the public display limit or become dependencies of this query.
    const [active, legacyActive] = await Promise.all([
      ctx.db
        .query("brandLogos")
        .withIndex("by_active_and_sortOrder", (q) => q.eq("active", true))
        .take(200),
      ctx.db
        .query("brandLogos")
        .withIndex("by_active_and_sortOrder", (q) => q.eq("active", null))
        .take(200),
    ]);
    return [...active, ...legacyActive]
      .sort(
        (a, b) =>
          a.sortOrder - b.sortOrder || a._creationTime - b._creationTime,
      )
      .slice(0, 200)
      .map(logoDTO);
  },
});
export const pageForAdmin = query({
  args: { paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(adminDto),
  handler: async (ctx, args) => {
    await requireOwner(ctx);
    const result = await ctx.db
      .query("brandLogos")
      .withIndex("by_sortOrder")
      .paginate(args.paginationOpts);
    return { ...result, page: result.page.map(logoDTO) };
  },
});
export const listForAdmin = query({
  args: {},
  returns: v.array(dto),
  handler: async (ctx) => {
    await requireOwner(ctx);
    return readLogos(ctx);
  },
});
export const setActive = mutation({
  args: { id: v.id("brandLogos"), active: v.boolean() },
  returns: v.null(),
  handler: async (ctx, args) => {
    await requireOwner(ctx);
    await ctx.db.patch("brandLogos", args.id, {
      active: args.active,
      updated: new Date().toISOString(),
    });
    return null;
  },
});

export const update = mutation({
  args: { id: v.id("brandLogos"), changes: logoChanges },
  returns: v.null(),
  handler: async (ctx, { id, changes }) => {
    await requireOwner(ctx);
    if (!(await ctx.db.get("brandLogos", id)))
      throw new ConvexError("This logo no longer exists.");
    await ctx.db.patch("brandLogos", id, logoPatch(changes));
    return null;
  },
});

export const remove = mutation({
  args: { id: v.id("brandLogos") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    await requireOwner(ctx);
    if (await ctx.db.get("brandLogos", id))
      await ctx.db.delete("brandLogos", id);
    return null;
  },
});
