import { useState } from "react";
import { ChevronDown, ExternalLink } from "lucide-react";
import type { Doc } from "@convex/_generated/dataModel";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { isEventLink } from "@/lib/showpass/snapshot";

type Events = NonNullable<Doc<"showpass">["snapshot"]>["events"];

function ticketStatus(event: Events[number]) {
  if (event.soldOut) return "Sold out";
  if (!event.tickets) return "Missing data";
  if (!event.tickets.length) return "No types";
  return event.tickets.length === 1
    ? "1 type"
    : event.tickets.length + " types";
}

export default function EventList({
  events,
  now,
  timeZone,
}: {
  events: Events;
  now: number;
  timeZone: string;
}) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const term = search.trim().toLowerCase();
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
  const visible = events.filter((event) => {
    if (filter === "upcoming" && event.startsAt <= now) return false;
    if (filter === "started" && event.startsAt > now) return false;
    if (filter === "types" && !event.tickets?.length) return false;
    if (filter === "missing" && (event.tickets || event.soldOut)) return false;
    if (filter === "none" && (event.soldOut || event.tickets?.length !== 0))
      return false;
    if (filter === "sold" && !event.soldOut) return false;
    return (
      !term ||
      [
        event.title,
        event.venue,
        event.address,
        ...(event.tickets ?? []).map((t) => t.name + " " + t.id),
      ].some((value) => value?.toLowerCase().includes(term))
    );
  });
  return (
    <section aria-labelledby="events-heading">
      <div className="mb-3 flex items-center justify-between">
        <h2
          id="events-heading"
          className="text-lg font-semibold tracking-tight"
        >
          Events
        </h2>
        <output className="text-sm text-muted-foreground">
          {visible.length} of {events.length}
        </output>
      </div>
      <div className="mb-4 grid gap-2 sm:grid-cols-[1fr_14rem]">
        <Input
          type="search"
          className="h-12 min-w-0 rounded-xl"
          aria-label="Search events, venues and tickets"
          placeholder="Search events, venues or tickets"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <NativeSelect
          aria-label="Filter events"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">All events</option>
          <option value="upcoming">Upcoming</option>
          <option value="started">Already started</option>
          <option value="types">With ticket types</option>
          <option value="missing">Missing ticket data</option>
          <option value="none">No ticket types</option>
          <option value="sold">Sold out</option>
        </NativeSelect>
      </div>
      <div className="divide-y rounded-xl border">
        {visible.map((event) => (
          <details key={event.href + event.startsAt} className="group">
            <summary className="grid cursor-pointer list-none grid-cols-[4.5rem_1fr_auto] items-center gap-x-3 gap-y-2 rounded-xl px-3 py-4 hover:bg-tint focus-visible:outline-orange-600 sm:grid-cols-[5rem_1fr_auto_auto] sm:px-5 [&::-webkit-details-marker]:hidden">
              <span className="text-sm font-semibold">
                {date.format(event.startsAt)}
                <span className="block text-xs font-normal text-muted-foreground">
                  {time.format(event.startsAt)}
                </span>
              </span>
              <span className="min-w-0 text-sm font-semibold wrap-anywhere">
                {event.title}
                <span className="block font-normal text-muted-foreground">
                  {event.venue || "Venue unknown"}
                </span>
              </span>
              <span className="col-start-2 row-start-2 w-fit rounded-full bg-muted px-2.5 py-1 text-xs font-medium sm:col-start-3 sm:row-start-1">
                {ticketStatus(event)}
              </span>
              <ChevronDown
                aria-hidden="true"
                size={17}
                className="col-start-3 row-start-1 group-open:rotate-180 sm:col-start-4"
              />
            </summary>
            <div className="space-y-3 px-4 pb-5 text-sm wrap-anywhere sm:pl-28">
              {event.address && <p>{event.address}</p>}
              {event.endsAt && (
                <p>
                  Ends {date.format(event.endsAt)} at{" "}
                  {time.format(event.endsAt)}
                </p>
              )}
              {event.tickets?.length ? (
                <ul className="space-y-1">
                  {event.tickets.map((t) => (
                    <li
                      key={t.id}
                      className="flex flex-wrap justify-between gap-2 rounded-lg bg-brand-cream px-3 py-2"
                    >
                      {t.name}
                      <span className="text-muted-foreground">#{t.id}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>
                  {event.soldOut
                    ? "Marked sold out at fetch time."
                    : event.tickets
                      ? "No ticket types were saved."
                      : "This record has no ticket data."}
                </p>
              )}
              {isEventLink(event.href) && (
                <a
                  className="inline-flex items-center gap-1 font-medium underline underline-offset-4"
                  href={event.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View on Showpass <ExternalLink size={14} aria-hidden="true" />
                </a>
              )}
            </div>
          </details>
        ))}
        {!visible.length && (
          <p className="p-5 text-sm">
            No matching events.{" "}
            <button
              type="button"
              className="font-medium underline"
              onClick={() => {
                setSearch("");
                setFilter("");
              }}
            >
              Clear filters
            </button>
          </p>
        )}
      </div>
    </section>
  );
}
