import Image from "next/image";
import { ArrowUpRight, ArrowLeft, ScanLine, Ticket } from "lucide-react";
import { useState } from "react";
import type { Listing } from "./CalgaryEvents";
import { Button } from "@/components/ui/buttons/button";
import { NativeSelect } from "@/components/ui/native-select";
import styles from "../showcase.module.css";
import css from "./events.module.css";

export default function EventTicket({
  event,
  back,
  onPrint,
}: {
  event: Listing;
  back?: () => void;
  onPrint: () => void;
}) {
  const [failed, setFailed] = useState(false);
  const [id, setId] = useState(event.tickets[0]?.id);
  const [status, setStatus] = useState<
    "preview" | "printed" | "admitted" | "duplicate"
  >("preview");
  const [number, setNumber] = useState(0);
  const type = event.tickets.find((t) => t.id === id);
  const label = event.soldOut
    ? "Sold out"
    : type
      ? "View tickets on Showpass"
      : "Check availability on Showpass";
  return (
    <div className={css.preview}>
      {event.banner && !failed && (
        <div className={css.art}>
          <Image
            src={event.banner}
            alt=""
            fill
            sizes="(min-width:1300px) 512px, (min-width:861px) 40vw, 85vw"
            onError={() => setFailed(true)}
          />
        </div>
      )}
      <div className={css.info}>
        <a
          className={css.ticket}
          data-print={!!back && !!type}
          href={event.href}
          target="_blank"
          rel="noopener noreferrer"
        >
          <div>
            <small>
              {event.date} · {event.time}
              {event.end && " – " + event.end} · Calgary time
            </small>
            <h3>{event.title}</h3>
            {event.venue && <p>{event.venue}</p>}
            {event.address && <p className={css.address}>{event.address}</p>}
            {type && (
              <p className={css.type}>
                {event.tickets
                  .slice(0, 2)
                  .map((ticket) => ticket.name)
                  .join(" · ")}
                {event.tickets.length > 2 &&
                  " · +" + (event.tickets.length - 2) + " more"}
              </p>
            )}
          </div>
          <span>
            {label}
            {event.soldOut ? " · Event details" : null}
            <ArrowUpRight aria-hidden="true" />
          </span>
        </a>
        {type ? (
          <details className={css.demo}>
            <summary>
              <ScanLine size={18} aria-hidden="true" />
              What happens if you scan twice?
            </summary>
            {event.tickets.length > 1 && (
              <label className={styles.showChoices}>
                Ticket type
                <NativeSelect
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
            )}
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
        {back && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className={css.back}
            onClick={back}
          >
            <ArrowLeft />
            Back to the lineup
          </Button>
        )}
      </div>
    </div>
  );
}
