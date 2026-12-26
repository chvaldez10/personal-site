import { isEventLink } from "./snapshot";
import { z } from "zod";

export const timeZone = "America/Edmonton";
const calendar = new Intl.DateTimeFormat("en-CA", {
  timeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const hour = new Intl.DateTimeFormat("en-GB", {
  timeZone,
  hour: "2-digit",
  hourCycle: "h23",
});

// Midnight in Calgary is 06:00 or 07:00 UTC. Check each boundary
// independently since the offset can change during the week.
function midnight(date: string) {
  const six = Date.parse(date + "T06:00:00Z");
  return hour.format(six) === "00" ? six : six + 3600000;
}

export function calgaryWeek(now: number) {
  const day = calendar.format(now);
  const next = new Date(day + "T00:00:00Z");
  next.setUTCDate(next.getUTCDate() + 7);
  return {
    day,
    start: midnight(day),
    end: midnight(next.toISOString().slice(0, 10)),
  };
}

export function discoveryUrl({ start, end }: ReturnType<typeof calgaryWeek>) {
  const url = new URL("https://www.showpass.com/api/public/discovery/");
  url.search = new URLSearchParams({
    point_location: "51.0447,-114.0719,25",
    categories:
      "music,comedy,fairs_and_festivals,food_and_beverage,arts_and_theatres",
    starts_on__gte: new Date(start).toISOString(),
    starts_on__lt: new Date(end).toISOString(),
    ordering: "starts_on",
    page_size: "12",
  }).toString();
  return url;
}

const ticket = z.object({
  id: z.number().int().positive(),
  name: z.string().trim().min(1).max(150),
  inventory_left: z.number().nonnegative().nullish(),
});

function readTickets(items: unknown[]) {
  const ids = new Set<number>();
  return items
    .flatMap((value) => {
      const parsed = ticket.safeParse(value);
      if (
        !parsed.success ||
        parsed.data.inventory_left === 0 ||
        ids.has(parsed.data.id)
      )
        return [];
      const { id, name } = parsed.data;
      ids.add(id);
      return [{ id, name }];
    })
    .slice(0, 12);
}

const event = z.object({
  type: z.literal("event"),
  status: z.string().nullish(),
  sub_items: z.array(z.unknown()).catch([]),
  no_sub_items: z.boolean().nullish(),
  sold_out: z.boolean().nullish(),
  inventory_sold_out: z.boolean().nullish(),
  public_inventory_sold_out: z.boolean().nullish(),
  ends_on: z.string().nullish(),
  name: z.string().trim().min(1),
  starts_on: z.string().transform(Date.parse).pipe(z.number()),
  frontend_details_url: z.url().refine(isEventLink),
  location: z
    .object({
      name: z.string().nullish(),
      street_name: z.string().nullish(),
      city: z.string().nullish(),
    })
    .nullish(),
  image_banner: z.string().nullish(),
  image: z.string().nullish(),
});

export function readEvents(data: unknown) {
  const { results } = z
    .object({ results: z.array(z.unknown()).max(12) })
    .parse(data);
  const events = results.flatMap((row) => {
    const parsed = event.safeParse(row);
    if (!parsed.success) return [];
    const item = parsed.data;
    const banner = [item.image_banner, item.image].find((url) =>
      url?.startsWith(
        "https://doavub8d2uzrx.cloudfront.net/media/images/events/",
      ),
    );
    if (item.status && item.status !== "sp_event_active") return [];
    const soldOut = !!(
      item.sold_out ||
      item.inventory_sold_out ||
      item.public_inventory_sold_out
    );
    const endsAt = Date.parse(item.ends_on ?? "");
    const address = [item.location?.street_name, item.location?.city]
      .filter(Boolean)
      .join(", ");
    return [
      {
        soldOut,
        tickets:
          soldOut || item.no_sub_items ? [] : readTickets(item.sub_items),
        ...(endsAt > item.starts_on ? { endsAt } : {}),
        ...(address ? { address } : {}),
        title: item.name,
        startsAt: item.starts_on,
        href: item.frontend_details_url,
        venue: item.location?.name || null,
        banner: banner ?? null,
      },
    ];
  });
  if (results.length && !events.length)
    throw new Error("No recognizable Showpass events");
  return events;
}
