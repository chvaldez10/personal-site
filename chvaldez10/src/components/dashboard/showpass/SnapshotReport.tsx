import type { FunctionReturnType } from "convex/server";
import type { api } from "@convex/_generated/api";
import { Clock3, CalendarDays, Ticket, Database, Info } from "lucide-react";
import { snapshotTimeZone } from "@/lib/showpass/snapshot";
import EventList from "./EventList";

const hour = 3600000;
type Result = FunctionReturnType<typeof api.showpass.forDashboard>;

export default function SnapshotReport({
  result,
  now,
  children,
}: {
  result: Result;
  now: number;
  children: React.ReactNode;
}) {
  const snapshot = result?.snapshot ?? null;
  const events = snapshot?.events ?? [];
  const timeZone = snapshotTimeZone(snapshot);
  const date = new Intl.DateTimeFormat("en-US", {
    timeZone,
    month: "short",
    day: "numeric",
  });
  const stamp = new Intl.DateTimeFormat("en-US", {
    timeZone,
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  const day = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const today = snapshot?.day === day.format(now);
  const expired = snapshot && now - snapshot.fetchedAt >= 48 * hour;
  const pending = result && (!snapshot || result.attempt > snapshot.fetchedAt);
  const state = pending
    ? "Last attempt unsaved"
    : today
      ? "Updated today"
      : expired
        ? "Expired"
        : snapshot
          ? "Using older results"
          : "Awaiting first fetch";
  // The cron checks at the top of each hour and skips days already saved.
  let next = (Math.floor(now / hour) + 1) * hour;
  if (today) {
    while (next < snapshot.end && day.format(next) === snapshot.day)
      next += hour;
  }
  const missing = events.filter(
    (e) => e.tickets === undefined && !e.soldOut,
  ).length;
  const withTypes = events.filter((e) => e.tickets?.length).length;
  const types = events.reduce((n, e) => n + (e.tickets?.length ?? 0), 0);
  const stats = [
    { icon: Database, label: "Stored events", value: events.length },
    {
      icon: CalendarDays,
      label: "Upcoming",
      value: events.filter((e) => e.startsAt > now).length,
    },
    { icon: Ticket, label: "Ticket types", value: types },
  ];
  return (
    <div className="space-y-7">
      <section
        className="rounded-2xl border border-orange-200 bg-brand-cream p-5 sm:p-6"
        aria-labelledby="fetch-heading"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="fetch-heading"
            className="flex items-center gap-2 text-lg font-semibold tracking-tight"
          >
            <Clock3 size={19} className="text-highlight" aria-hidden="true" />
            Fetch schedule
          </h2>
          <span
            className={
              today && !pending
                ? "rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900"
                : "rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-950"
            }
          >
            {state}
          </span>
        </div>
        <dl className="my-5 grid gap-4 text-sm sm:grid-cols-3">
          {[
            [
              "Last attempt",
              result ? stamp.format(result.attempt) : "No attempts yet",
            ],
            [
              "Last successful fetch",
              snapshot ? stamp.format(snapshot.fetchedAt) : "No result yet",
            ],
            [
              today ? "Next scheduled fetch" : "Next hourly check",
              stamp.format(next),
            ],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="mt-1 text-base font-semibold tabular-nums">
                {value}
              </dd>
            </div>
          ))}
        </dl>
        <p className="border-t border-orange-200 pt-4 text-sm leading-relaxed">
          All times are in Calgary. The search runs at midnight and retries
          hourly until a result is saved. An empty result counts as a success.
        </p>
        {children}
        {expired && (
          <p className="mt-2 text-sm font-medium">
            The homepage hides results after 48 hours.
          </p>
        )}
      </section>
      {snapshot && (
        <section aria-labelledby="snapshot-heading">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="snapshot-heading"
              className="text-lg font-semibold tracking-tight"
            >
              Saved results
            </h2>
            <p className="text-sm text-muted-foreground">
              {date.format(snapshot.start)} –{" "}
              {date.format(snapshot.end - 12 * hour)} · Up to 12 events
            </p>
          </div>
          <dl className="grid grid-cols-3 divide-x rounded-xl border py-4">
            {stats.map(({ icon: Icon, label, value }) => (
              <div
                key={label}
                className="flex flex-col-reverse justify-end gap-1 px-3 sm:px-5"
              >
                <dt className="text-xs text-muted-foreground sm:text-sm">
                  {label}
                </dt>
                <dd className="flex items-center gap-2 text-2xl font-semibold tracking-tight tabular-nums">
                  <Icon
                    size={18}
                    className="hidden text-highlight sm:block"
                    aria-hidden="true"
                  />
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          {events.length > 0 ? (
            <div className="mt-5 space-y-2">
              <div className="flex flex-wrap justify-between gap-1 text-sm">
                <span className="font-medium">Events with ticket types</span>
                <span className="tabular-nums">
                  {withTypes} of {events.length}
                </span>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full bg-muted"
                aria-hidden="true"
              >
                <div
                  className="h-full rounded-full bg-orange-600"
                  style={{ width: (100 * withTypes) / events.length + "%" }}
                />
              </div>
              {missing > 0 && (
                <p className="flex items-start gap-2 pt-1 text-sm text-muted-foreground">
                  <Info
                    size={16}
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  Ticket data wasn’t saved for {missing}{" "}
                  {missing === 1 ? "event" : "events"}. Availability is unknown.
                </p>
              )}
            </div>
          ) : (
            <p className="mt-4 text-sm">
              The last successful search returned no events.
            </p>
          )}
        </section>
      )}
      {events.length > 0 && (
        <EventList events={events} now={now} timeZone={timeZone} />
      )}
    </div>
  );
}
