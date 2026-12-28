import { ChevronsUp } from "lucide-react";
import type { ReactNode, Ref } from "react";
import { PublicLink } from "@/components/layout/PublicNavigation";
import EventDetails from "./EventDetails";
import type { ScanState } from "./scenario";
import styles from "./check-in.module.css";

export default function CheckInAdmission({
  entranceOpen,
  ready,
  entryTrack,
  enterLink,
  scanned,
  scanState,
  scanButton,
  toggleScan,
  fallback,
  children,
}: {
  entranceOpen: boolean;
  ready: boolean;
  entryTrack: Ref<HTMLDivElement>;
  enterLink: Ref<HTMLAnchorElement>;
  scanned: boolean;
  scanState: ScanState;
  scanButton: Ref<HTMLButtonElement>;
  toggleScan: () => void;
  fallback: boolean;
  children: ReactNode;
}) {
  return (
    <div className={styles.admission}>
      {entranceOpen && (
        <div className={styles.entryLayer} data-tracking={ready}>
          <div ref={entryTrack} className={styles.entryTrack}>
            <div className={styles.entryCrop}>
              <div className={styles.photoBounds}>
                <PublicLink
                  ref={enterLink}
                  href="#current-work-experience"
                  className={styles.entryGate}
                >
                  <ChevronsUp aria-hidden="true" />
                  Enter the site
                </PublicLink>
              </div>
            </div>
          </div>
        </div>
      )}
      <output className="sr-only">
        {scanned
          ? "Ticket scanned."
          : scanState === "scanning"
            ? "Scanning phone pass."
            : ""}
      </output>
      <EventDetails
        scanState={scanState}
        scanButton={scanButton}
        onToggleScan={toggleScan}
      />
      {children}
      <output className="sr-only">
        {fallback && "Still view. Phone check-in is available."}
      </output>
    </div>
  );
}
