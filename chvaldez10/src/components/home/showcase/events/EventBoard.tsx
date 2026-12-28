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
  onFeature,
  onBack,
}: {
  snapshot: NonNullable<Listings["snapshot"]>;
  selected: Listing | null;
  onSelect: (event: Listing, button: HTMLButtonElement) => void;
  onFeature: (event: Listing) => void;
  onBack: () => void;
}) {
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduce, setReduce] = useState(true);
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setVisible] = useState(false);
  const board = useRef<HTMLDivElement>(null);
  const [highlight, setHighlight] = useState<Listing | null>(null);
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
    inView &&
    !hover &&
    !focused &&
    count > 1;
  useEffect(() => {
    if (!automatic) return;
    const id = setInterval(() => setStep((n) => n + 1), 5500);
    return () => clearInterval(id);
  }, [automatic]);
  const page = count > rows ? Math.floor(step / rows) : 0;
  const visible = Array.from({ length: Math.min(count, rows) }, (_, slot) => {
    const offset = count > rows && slot < step % rows ? rows : 0;
    return events[(page * rows + slot + offset) % count];
  });
  const active =
    highlight && visible.includes(highlight)
      ? highlight
      : visible[
          count <= rows ? step % count : step === 0 ? 0 : (step - 1) % rows
        ];
  useEffect(() => {
    if (active) onFeature(active);
  }, [active, onFeature]);
  function turn(direction: number) {
    setPaused(true);
    setStep((step + direction * rows + count * rows) % (count * rows));
  }
  if (!count) return null;
  return (
    <div className={css.board}>
      <div className={css.heading}>
        <div>
          <p>
            {snapshot.range} · Calgary time
            {snapshot.stale && " · Last updated " + snapshot.lastUpdated}
          </p>
        </div>
        {selected ? (
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft /> All events
          </Button>
        ) : (
          (count > rows || (!reduce && count > 1)) && (
            <div className={css.controls}>
              {count > rows && (
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Previous events"
                  onClick={() => turn(-1)}
                >
                  <ArrowLeft />
                </Button>
              )}
              {!reduce && (
                <Button
                  variant="outline"
                  size="icon"

                  aria-label={paused ? "Resume updates" : "Pause updates"}
                  onClick={() => setPaused(!paused)}
                >
                  {paused ? <Play /> : <Pause />}
                </Button>
              )}
              {count > rows && (
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Next events"
                  onClick={() => turn(1)}
                >
                  <ArrowRight />
                </Button>
              )}
            </div>
          )
        )}
      </div>
      <div
        className={css.case}
        ref={board}
        inert={!!selected}
        onPointerEnter={(e) => setHover(e.pointerType === "mouse")}
        onPointerLeave={() => {
          setHover(false);
          setHighlight(null);
        }}
        onFocus={() => setFocused(true)}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            setFocused(false);
            setHighlight(null);
          }
        }}
      >
        {visible.map((event, slot) => {
          return (
            <button
              key={slot}
              type="button"
              className={css.row}
              data-active={active === event}
              onFocus={() => setHighlight(event)}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setHighlight(event);
              }}
              onClick={(e) => onSelect(event, e.currentTarget)}
            >
              <span className={css.sr}>Show in box office </span>
              <span key={event.href + event.startsAt} className={css.strip}>
                <span className={css.date}>{event.date}</span>
                <span className={css.name}>
                  <strong title={event.title}>{event.title}</strong>
                  {event.venue && (
                    <span title={event.venue} className={css.venue}>
                      {event.venue}
                    </span>
                  )}
                </span>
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
        <span>
          {selected
            ? "Preview only. Purchase on Showpass."
            : "Select an event to see its tickets."}
        </span>
        {selected ? (
          <button type="button" className={css.returnLink} onClick={onBack}>
            Back to events
          </button>
        ) : (
          <a href="https://www.showpass.com/">Explore Showpass ↗</a>
        )}
      </div>
    </div>
  );
}
