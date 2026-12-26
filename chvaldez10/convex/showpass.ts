import { v } from "convex/values";
import { internalMutation, query } from "./_generated/server";
import { requireOwner } from "./permissions";
import { eventSnapshot } from "./schema";

export const latest = query({
  args: {},
  handler: async (ctx) => {
    const snapshot = (await ctx.db.query("showpass").unique())?.snapshot;
    if (!snapshot) return null;
    // New storage fields stay private unless the box office needs them.
    const { day, start, end, fetchedAt, events } = snapshot;
    return {
      day,
      start,
      end,
      fetchedAt,
      events: events.map(
        ({
          title,
          startsAt,
          endsAt,
          address,
          venue,
          banner,
          href,
          soldOut,
          tickets,
        }) => ({
          title,
          startsAt,
          endsAt,
          address,
          venue,
          banner,
          href,
          soldOut,
          tickets: tickets?.map(({ id, name }) => ({ id, name })),
        }),
      ),
    };
  },
});

export const forDashboard = query({
  args: {},
  handler: async (ctx) => {
    await requireOwner(ctx);
    const row = await ctx.db.query("showpass").unique();
    return row ? { attempt: row.attempt, snapshot: row.snapshot } : null;
  },
});

// A single row serializes overlapping jobs, including retries after a crash.
export const claim = internalMutation({
  args: { day: v.string(), manual: v.optional(v.boolean()) },
  handler: async (ctx, { day, manual }) => {
    if (manual) await requireOwner(ctx);
    const row = await ctx.db.query("showpass").unique();
    const now = Date.now();
    if (row) {
      // Reserve the 15-second request window across tabs and cron runs.
      if (now - row.attempt < 20000 || (row.snapshot && row.snapshot.day > day))
        return null;
      const attemptedThisHour =
        Math.floor(row.attempt / 3600000) === Math.floor(now / 3600000);
      if (!manual && (row.snapshot?.day === day || attemptedThisHour))
        return null;
    }
    if (row) await ctx.db.patch("showpass", row._id, { attempt: now });
    else await ctx.db.insert("showpass", { attempt: now, snapshot: null });
    return now;
  },
});

export const save = internalMutation({
  args: { attempt: v.number(), snapshot: eventSnapshot },
  handler: async (ctx, { attempt, snapshot }) => {
    const row = await ctx.db.query("showpass").unique();
    if (row?.attempt !== attempt) return false;
    await ctx.db.patch("showpass", row._id, { snapshot });
    return true;
  },
});
