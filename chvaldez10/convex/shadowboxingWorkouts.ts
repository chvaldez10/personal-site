import { ConvexError, v } from "convex/values";
import {
  paginationOptsValidator,
  paginationResultValidator,
} from "convex/server";
import { mutation, query } from "./_generated/server";
import schema, { savedWorkoutFields } from "./schema";
import { requireOwner } from "./permissions";
import {
  MAX_PRACTICE_MINUTES,
  MAX_ROUND_MINUTES,
  MAX_SESSION_MINUTES,
  MAX_WORKOUT_ROUNDS,
} from "../src/lib/workouts/limits.mjs";

function text(value: string, label: string, minimum: number, maximum: number) {
  const trimmed = value.trim();
  if (trimmed.length < minimum || trimmed.length > maximum)
    throw new ConvexError(`${label} must be ${minimum}–${maximum} characters.`);
  return trimmed;
}

function minutes(value: number, label: string, maximum: number) {
  if (!Number.isInteger(value) || value < 1 || value > maximum)
    throw new ConvexError(`${label} must be 1–${maximum} minutes.`);
  return value;
}

export const list = query({
  args: {},
  returns: v.array(schema.doc("shadowboxingWorkouts")),
  handler: async (ctx) => {
    const owner = await requireOwner(ctx);
    return ctx.db
      .query("shadowboxingWorkouts")
      .withIndex("by_ownerId_and_updatedAt", (q) => q.eq("ownerId", owner._id))
      .order("desc")
      .take(50);
  },
});

export const page = query({
  args: { paginationOpts: paginationOptsValidator },
  returns: paginationResultValidator(
    v.object({
      _id: v.id("shadowboxingWorkouts"),
      title: v.string(),
      discipline: v.string(),
      focus: v.string(),
      updatedAt: v.number(),
      roundCount: v.number(),
      totalMinutes: v.number(),
    }),
  ),
  handler: async (ctx, args) => {
    const owner = await requireOwner(ctx);
    const result = await ctx.db
      .query("shadowboxingWorkouts")
      .withIndex("by_ownerId_and_updatedAt", (q) => q.eq("ownerId", owner._id))
      .order("desc")
      .paginate(args.paginationOpts);
    return {
      ...result,
      page: result.page.map((workout) => ({
        _id: workout._id,
        title: workout.title,
        discipline: workout.discipline,
        focus: workout.focus,
        updatedAt: workout.updatedAt,
        roundCount: workout.rounds.length,
        totalMinutes: workout.rounds.reduce(
          (sum, round) => sum + round.lengthMinutes,
          0,
        ),
      })),
    };
  },
});

export const get = query({
  // A string allows malformed/deleted URL parameters to produce a usable
  // not-found state without casting an untrusted value to an Id in the UI.
  args: { id: v.string() },
  returns: v.union(schema.doc("shadowboxingWorkouts"), v.null()),
  handler: async (ctx, args) => {
    const owner = await requireOwner(ctx);
    const id = ctx.db.normalizeId("shadowboxingWorkouts", args.id);
    if (!id) return null;
    const workout = await ctx.db.get("shadowboxingWorkouts", id);
    return workout?.ownerId === owner._id ? workout : null;
  },
});

export const save = mutation({
  args: { id: v.optional(v.id("shadowboxingWorkouts")), ...savedWorkoutFields },
  returns: v.id("shadowboxingWorkouts"),
  handler: async (ctx, args) => {
    const owner = await requireOwner(ctx);
    const title = text(args.title, "Session name", 2, 80);
    const discipline = text(args.discipline, "Style", 2, 40);
    const focus = text(args.focus, "Focus", 2, 40);
    const targetMinutes = minutes(
      args.targetMinutes,
      "Target",
      MAX_PRACTICE_MINUTES,
    );
    const roundLengthMinutes = minutes(
      args.roundLengthMinutes,
      "Round length",
      MAX_ROUND_MINUTES,
    );
    if (args.rounds.length < 1 || args.rounds.length > MAX_WORKOUT_ROUNDS)
      throw new ConvexError(`Save 1–${MAX_WORKOUT_ROUNDS} rounds per session.`);
    const rounds = args.rounds.map((item) => ({
      name: text(item.name, "Round name", 2, 80),
      lengthMinutes: minutes(
        item.lengthMinutes,
        "Round length",
        MAX_ROUND_MINUTES,
      ),
      objective: text(item.objective, "Objective", 12, 240),
      coachingCue: text(item.coachingCue, "Coaching cue", 8, 180),
      techniqueReminder: text(
        item.techniqueReminder,
        "Technique reminder",
        0,
        160,
      ),
    }));
    if (
      rounds.reduce((sum, item) => sum + item.lengthMinutes, 0) >
      MAX_SESSION_MINUTES
    )
      throw new ConvexError(
        `Saved audio sessions can be at most ${MAX_SESSION_MINUTES} minutes.`,
      );
    const document = {
      ownerId: owner._id,
      title,
      discipline,
      focus,
      targetMinutes,
      roundLengthMinutes,
      rounds,
      updatedAt: Date.now(),
    };
    if (args.id) {
      const existing = await ctx.db.get("shadowboxingWorkouts", args.id);
      if (!existing || existing.ownerId !== owner._id)
        throw new ConvexError("Session not found.");
      await ctx.db.replace("shadowboxingWorkouts", args.id, document);
      return args.id;
    }
    return ctx.db.insert("shadowboxingWorkouts", document);
  },
});

export const remove = mutation({
  args: { id: v.id("shadowboxingWorkouts") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    const owner = await requireOwner(ctx);
    const workout = await ctx.db.get("shadowboxingWorkouts", id);
    if (!workout || workout.ownerId !== owner._id)
      throw new ConvexError("Session not found.");
    await ctx.db.delete("shadowboxingWorkouts", id);
    return null;
  },
});
