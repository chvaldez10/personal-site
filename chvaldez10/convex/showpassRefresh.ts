"use node";

import { internal } from "./_generated/api";
import { action, internalAction, type ActionCtx } from "./_generated/server";
import {
  calgaryWeek,
  discoveryUrl,
  readEvents,
} from "../src/lib/showpass/discovery";

async function fetchEvents(
  ctx: ActionCtx,
  manual: boolean,
): Promise<number | null> {
  const week = calgaryWeek(Date.now());
  const attempt = await ctx.runMutation(internal.showpass.claim, {
    day: week.day,
    manual,
  });
  if (attempt === null) return null;
  const response = await fetch(discoveryUrl(week), {
    signal: AbortSignal.timeout(15000),
    redirect: "error",
  });
  if (!response.ok)
    throw new Error("Showpass discovery returned " + response.status);
  const events = readEvents(await response.json());
  const saved = await ctx.runMutation(internal.showpass.save, {
    attempt,
    snapshot: { ...week, fetchedAt: Date.now(), events },
  });
  return saved ? events.length : null;
}

export const refresh = internalAction({
  args: {},
  handler: async (ctx): Promise<void> => {
    await fetchEvents(ctx, false);
  },
});

export const refreshNow = action({
  args: {},
  handler: async (ctx): Promise<number | null> => fetchEvents(ctx, true),
});
