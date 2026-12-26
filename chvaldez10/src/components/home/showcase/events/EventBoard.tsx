"use client";
import { useState, useEffect, useRef } from "react";
import { Ticket, ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/buttons/button";
import type { Listings, Listing } from "./CalgaryEvents";
import css from "./events.module.css";

const rows = 4;

export default function EventBoard({
  snapshot,
  selected,
  onSelect,
}: {
  snapshot: NonNullable<Listings["snapshot"]>;
  selected: Listing | null;
  onSelect: (event: Listing, button: HTMLButtonElement) => void;
}) {
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduce, setReduce] = useState(true);
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const board = useRef<HTMLElement>(null);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduce(media.matches);
    sync();
    media.addEventListener("change", sync);
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    if (board.current) observer.observe(board.current);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", sync);
    };
  }, []);
  const events = snapshot.events;
  const count = events.length;
  const automatic =
    !paused &&
    !reduce &&
    !selected &&
    visible &&
    !hover &&
    !focused &&
    count > rows;
  useEffect(() => {
    if (!automatic) return;
    const id = setInterval(() => setStep((n) => n + 1), 5500);
    return () => clearInterval(id);
  }, [automatic]);
  const page = Math.floor(step / rows);
  function turn(direction: number) {
    setPaused(true);
    setStep((step + direction * rows + count * rows) % (count * rows));
  }
  if (!count) return null;
  return (
    <section ref={board} className={css.board} aria-labelledby="calgary-events">
      <div className={css.heading}>
        <div>
          <h3 id="calgary-events">This week’s lineup</h3>
          <p>
            {snapshot.range} · Calgary time
            {snapshot.stale && " · Last updated " + snapshot.lastUpdated}
          </p>
        </div>
        {count > rows && (
          <div className={css.controls}>
            <Button
              variant="outline"
              size="icon"
              aria-label="Previous events"
              onClick={() => turn(-1)}
            >
              <ArrowLeft />
            </Button>
            {!reduce && (
              <Button
                variant="outline"
                size="icon"
                disabled={!!selected}
                aria-label={
                  paused || selected ? "Resume updates" : "Pause updates"
                }
                onClick={() => setPaused(!paused)}
              >
                {paused || selected ? <Play /> : <Pause />}
              </Button>
            )}
            <Button
              variant="outline"
              size="icon"
              aria-label="Next events"
              onClick={() => turn(1)}
            >
              <ArrowRight />
            </Button>
          </div>
        )}
      </div>
      <div
        className={css.case}
        onPointerEnter={(e) => setHover(e.pointerType === "mouse")}
        onPointerLeave={() => setHover(false)}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
        }}
      >
        {Array.from({ length: Math.min(count, rows) }, (_, slot) => {
          // Each tick advances just one flap, leaving the other three in place.
          const start = page * rows;
          const index =
            (start + slot + (slot < step % rows ? rows : 0)) % count;
          const event = events[index];
          return (
            <button
              key={slot}
              type="button"
              className={css.row}
              aria-pressed={selected === event}
              onClick={(e) => onSelect(event, e.currentTarget)}
            >
              <span className={css.sr}>Show in box office </span>
              <span key={event.href + event.startsAt} className={css.strip}>
                <span className={css.date}>{event.date}</span>
                <strong>{event.title}</strong>
                <span className={css.venue}>{event.venue}</span>
                <span className={css.time}>
                  {event.soldOut ? "Sold out" : event.time}
                </span>
              </span>
              <span className={css.action}>
                <Ticket aria-hidden="true" />
              </span>
            </button>
          );
        })}
      </div>

      <div className={css.foot}>
        <span>Select an event to see its tickets.</span>
        <a href="https://www.showpass.com/">Explore Showpass ↗</a>
      </div>
    </section>
  );
}
