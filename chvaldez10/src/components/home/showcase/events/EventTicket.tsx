import Image from "next/image";
import {
  ArrowUpRight,
  CalendarDays,
  MapPin,
  ScanLine,
  Ticket,
} from "lucide-react";
import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import type { Listing } from "./CalgaryEvents";
import { Button } from "@/components/ui/buttons/button";
import { NativeSelect } from "@/components/ui/native-select";
import styles from "../showcase.module.css";
import css from "./events.module.css";

export default function EventTicket({
  event,
  printer,
  onPrint,
  onDemoOpen,
}: {
  event: Listing;
  printer: RefObject<HTMLSpanElement | null>;
  onPrint: () => void;
  onDemoOpen: () => void;
}) {
  const [failed, setFailed] = useState(false);
  const [id, setId] = useState(event.tickets[0]?.id);
  const [status, setStatus] = useState<
    "preview" | "printed" | "admitted" | "duplicate"
  >("preview");
  const [number, setNumber] = useState(0);
  const type = event.tickets.find((t) => t.id === id);
  const paper = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const sheet = paper.current;
    const slot = printer.current;
    if (!sheet) return;
    sheet.querySelector("h3")?.focus({ preventScroll: true });
    if (!slot) return;
    const ticket = sheet.getBoundingClientRect();
    const mouth = slot.getBoundingClientRect();
    const header =
      parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) ||
      0;
    // Keep both ends of the feed in view, including after selecting the last row on a phone.
    const panel = sheet.parentElement?.getBoundingClientRect();
    const fits = panel && panel.height + header + 24 <= innerHeight;
    const start = fits ? panel.top : Math.min(ticket.top, mouth.top - 24);
    if (start < header || ticket.bottom > innerHeight) {
      window.scrollBy({ top: start - header - 12, behavior: "instant" });
    }
    if (
      !event.tickets.length ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const animation = feedTicket(mouth, ticket, sheet);
    return () => animation.cancel();
  }, [printer, event]);
  const label = event.soldOut
    ? "Sold out"
    : type
      ? "View tickets on Showpass"
      : "Check availability on Showpass";
  return (
    <div ref={paper} className={css.preview}>
      {event.banner && !failed && (
        <div className={css.art}>
          <Image
            src={event.banner}
            alt=""
            fill
            sizes="(min-width:1792px) 900px, (min-width:861px) 52vw, 90vw"
            onError={() => setFailed(true)}
          />
        </div>
      )}
      <div className={css.info}>
        <h3 tabIndex={-1}>{event.title}</h3>
        <p>
          <CalendarDays size={18} aria-hidden="true" />
          {event.date} · {event.time}
          {event.end && " – " + event.end} · Calgary time
        </p>
        {event.venue && (
          <p>
            <MapPin size={18} aria-hidden="true" />
            {event.venue}
          </p>
        )}
        {event.address && <p className={css.address}>{event.address}</p>}
        <div className={css.actions}>
          {event.tickets.length > 1 ? (
            <label className={styles.showChoices}>
              Ticket type
              <NativeSelect
                title={type?.name}
                value={id}
                onChange={(e) => {
                  setId(Number(e.target.value));
                  setStatus("preview");
                  setNumber(0);
                }}
              >
                {event.tickets.map((t) => (
                  <option value={t.id} key={t.id}>
                    {t.name}
                  </option>
                ))}
              </NativeSelect>
            </label>
          ) : (
            type && <strong>{type.name}</strong>
          )}
          <Button asChild className={css.ticket}>
            <a href={event.href} target="_blank" rel="noopener noreferrer">
              {label}
              {event.soldOut ? " · Event details" : null}
              <ArrowUpRight aria-hidden="true" />
            </a>
          </Button>
        </div>
        {type ? (
          <details
            className={css.demo}
            onToggle={(e) => {
              if (e.currentTarget.open) onDemoOpen();
            }}
          >
            <summary>
              <ScanLine size={18} aria-hidden="true" />
              What happens if you scan twice?
            </summary>
            <div className={styles.ticketWell}>
              <div className={styles.ticket} key={number} data-state={status}>
                <div>
                  <span className={styles.ticketLabel}>
                    Sample only · {type.name}
                  </span>
                  <strong>{event.title}</strong>
                  <span>
                    {event.date} · {event.time}
                    {event.venue && " · " + event.venue}
                  </span>
                </div>
                <span className={styles.stub} aria-hidden="true">
                  <span />
                  <b>#{number || "–"}</b>
                </span>
              </div>
            </div>
            <div className={styles.ticketActions}>
              <Button
                type="button"
                onClick={() => {
                  setStatus("printed");
                  setNumber((n) => n + 1);
                  onPrint();
                }}
              >
                <Ticket />
                Print a sample ticket
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={status === "preview"}
                onClick={() =>
                  setStatus(status === "printed" ? "admitted" : "duplicate")
                }
              >
                <ScanLine />
                Scan ticket
              </Button>
            </div>
            <output className={styles.ticketStatus} data-state={status}>
              {status === "duplicate"
                ? "Already scanned. Print a fresh ticket to try again."
                : status === "admitted"
                  ? "Admitted. The ticket has been checked in."
                  : status === "printed"
                    ? "Ready to scan. Try scanning twice."
                    : "This sample won’t get you into the event."}
            </output>
          </details>
        ) : event.hasTicketData && !event.soldOut ? (
          <p className={css.none}>No tickets or events found</p>
        ) : null}
      </div>
    </div>
  );
}

// Reveal the leading edge below the slot before lifting the same sheet into place.
function feedTicket(mouth: DOMRect, target: DOMRect, sheet: HTMLElement) {
  const x = mouth.left + mouth.width / 2 - target.left - target.width / 2;
  const y = mouth.top - target.top;
  const scale = mouth.width / target.width;
  const feed = (amount: number) => ({
    transform: `translate(${x}px,${y}px) rotate(6deg) skewX(-24deg) scale(${scale},${scale * 0.64}) translateY(${(amount - 1) * 100}%)`,
    clipPath: `inset(${(1 - amount) * 100}% 0 0)`,
  });
  return sheet.animate(
    [
      feed(0),
      { ...feed(1), offset: 0.42, easing: "cubic-bezier(.25,.65,.25,1)" },
      { transform: "none", clipPath: "inset(0)" },
    ],
    { duration: 950 },
  );
}
