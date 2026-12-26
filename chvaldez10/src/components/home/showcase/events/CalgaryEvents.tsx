import { connection } from "next/server";
import { fetchQuery } from "convex/nextjs";
import { isEventLink, snapshotTimeZone } from "@/lib/showpass/snapshot";
import { api } from "@convex/_generated/api";

export async function loadListings() {
  await connection();
  try {
    const snapshot = await fetchQuery(api.showpass.latest, {});
    const now = Date.now();
    if (!snapshot) return { snapshot: null, now };

    const timeZone = snapshotTimeZone(snapshot);
    const date = new Intl.DateTimeFormat("en-US", {
      timeZone,
      month: "short",
      day: "numeric",
    });
    const time = new Intl.DateTimeFormat("en-US", {
      timeZone,
      hour: "numeric",
      minute: "2-digit",
    });
    const day = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });

    const listings = {
      fetchedAt: snapshot.fetchedAt,
      stale: day.format(now) !== snapshot.day,
      lastUpdated: date.format(snapshot.fetchedAt),
      range:
        date.format(snapshot.start) +
        " – " +
        date.format(snapshot.end - 12 * 3600000),
      events: snapshot.events
        .filter(
          (event) =>
            isEventLink(event.href) &&
            event.title.trim() &&
            Number.isFinite(event.startsAt) &&
            event.startsAt >= snapshot.start &&
            event.startsAt < snapshot.end,
        )
        .map((event) => ({
          ...event,
          hasTicketData: event.tickets !== undefined,
          tickets: event.soldOut ? [] : (event.tickets ?? []),
          time: time.format(event.startsAt),
          end: event.endsAt
            ? [
                day.format(event.endsAt) !== day.format(event.startsAt)
                  ? date.format(event.endsAt)
                  : null,
                time.format(event.endsAt),
              ]
                .filter(Boolean)
                .join(" ")
            : null,
          date: date.format(event.startsAt),
        })),
    };
    return { snapshot: listings, now };
  } catch {
    console.error("Calgary event listings are unavailable.");
    return { snapshot: null, now: Date.now() };
  }
}

export type Listings = Awaited<ReturnType<typeof loadListings>>;
export type Listing = NonNullable<Listings["snapshot"]>["events"][number];
