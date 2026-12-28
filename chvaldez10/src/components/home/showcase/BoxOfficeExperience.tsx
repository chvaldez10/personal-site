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
  const [featured, setFeatured] = useState<Listing | null>(null);
  const [demoOpened, setDemoOpened] = useState(false);
  const printer = useRef<HTMLSpanElement>(null);
  const [printed, setPrinted] = useState<{
    event: Listing;
    count: number;
  } | null>(null);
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
  const current =
    selected ?? (featured && events.includes(featured) ? featured : events[0]);
  useLayoutEffect(() => {
    if (!selected && origin.current) {
      origin.current.focus({ preventScroll: true });
      origin.current.scrollIntoView({ block: "nearest", behavior: "instant" });
      origin.current = null;
    }
  }, [selected]);
  function print(event: Listing) {
    setPrinted((previous) => ({ event, count: (previous?.count ?? 0) + 1 }));
  }
  function activate(event: Listing, button: HTMLButtonElement) {
    origin.current = button;
    setChoice(event);
    setPrinted(null);
  }
  function back() {
    setChoice(null);
    setPrinted(null);
  }
  return (
    <div className={styles.boxOffice}>
      <ScenePreview
        kind="box-office"
        demoOpened={demoOpened}
        show={current ? events.indexOf(current) : 0}
        printCount={printed && printed.event === current ? printed.count : 0}
        eventTitle={current?.title}
        printer={printer}
        banner={current?.banner}
        eventUrl={current?.tickets.length ? current.href : undefined}
      />
      {selected && (
        <EventTicket
          key={selected.href + selected.startsAt}
          event={selected}
          printer={printer}
          onDemoOpen={() => setDemoOpened(true)}
          onPrint={() => print(selected)}
        />
      )}
      {!current && (
        <div className={styles.boxOfficeControls}>
          <output>
            {expired
              ? "Current listings are unavailable."
              : "No tickets or events found"}
          </output>
          <a href="https://www.showpass.com/">Explore Showpass ↗</a>
        </div>
      )}
      {!expired && events.length > 0 && (
        <EventBoard
          snapshot={{ ...snapshot, events }}
          selected={selected}
          onSelect={activate}
          onFeature={setFeatured}
          onBack={back}
        />
      )}
    </div>
  );
}
