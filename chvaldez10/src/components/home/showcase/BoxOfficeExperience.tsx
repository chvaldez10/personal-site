"use client";

import { use, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Listing, Listings } from "./events/CalgaryEvents";
import EventBoard from "./events/EventBoard";
import EventTicket from "./events/EventTicket";
import ScenePreview from "./ScenePreview";
import styles from "./showcase.module.css";

export default function BoxOfficeExperience({
  listings,
}: {
  listings: Promise<Listings>;
}) {
  const { snapshot, now } = use(listings);
  const [clock, setClock] = useState(now);
  const [choice, setChoice] = useState<Listing | null>(null);
  const [printed, setPrinted] = useState<{
    event: Listing;
    count: number;
  } | null>(null);
  const office = useRef<HTMLDivElement>(null);
  const origin = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    const timer = window.setInterval(() => setClock(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);
  const expired = !snapshot || clock - snapshot.fetchedAt >= 48 * 3600000;
  const events = expired
    ? []
    : snapshot.events.filter((e) => e.startsAt > clock);
  const selected = choice && events.includes(choice) ? choice : null;
  const current = selected ?? events.find((e) => e.tickets.length) ?? events[0];
  function reveal() {
    const box = office.current;
    if (!box) return;
    const top =
      parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) ||
      0;
    box.scrollIntoView({
      block: box.offsetHeight + top + 24 > innerHeight ? "end" : "start",
      behavior: "instant",
    });
    box.querySelector("a")?.focus({ preventScroll: true });
  }
  useLayoutEffect(() => {
    if (selected) reveal();
  }, [selected]);
  function print(event: Listing) {
    setPrinted((previous) => ({ event, count: (previous?.count ?? 0) + 1 }));
  }
  function activate(event: Listing, button: HTMLButtonElement) {
    origin.current = button;
    if (event === selected) {
      reveal();
      return;
    }
    setChoice(event);
    if (event.tickets.length) print(event);
    else setPrinted(null);
  }
  function back() {
    setChoice(null);
    setPrinted(null);
    origin.current?.focus({ preventScroll: true });
    origin.current?.scrollIntoView({ block: "center", behavior: "instant" });
  }
  return (
    <>
      <div
        ref={office}
        className={styles.boxOffice}
        style={{ scrollMarginBlock: "12px" }}
      >
        <ScenePreview
          kind="box-office"
          show={current ? events.indexOf(current) : 0}
          printCount={printed && printed.event === current ? printed.count : 0}
          eventTitle={current?.title}
          eventUrl={current?.tickets.length ? current.href : undefined}
        />
        {current ? (
          <EventTicket
            key={current.href + current.startsAt}
            event={current}
            back={selected ? back : undefined}
            onPrint={() => print(current)}
          />
        ) : (
          <div className={styles.boxOfficeControls}>
            <output>
              {expired
                ? "Current listings are unavailable."
                : "No tickets or events found"}
            </output>
            <a href="https://www.showpass.com/">Explore Showpass ↗</a>
          </div>
        )}
      </div>
      {!expired && events.length > 0 && (
        <EventBoard
          snapshot={{ ...snapshot, events }}
          selected={selected}
          onSelect={activate}
        />
      )}
    </>
  );
}
