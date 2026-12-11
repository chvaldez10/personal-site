import { Check, QrCode, Scan } from "lucide-react";
import type { Ref } from "react";
import { Button } from "@/components/ui/buttons/button";
import {
  doorsTime,
  scanDuration,
  staffTime,
  type ScanState,
  type Sign,
} from "./scenario";
import styles from "./check-in.module.css";

type Props = {
  scanState: ScanState;
  choice: Sign | null;
  scanButton: Ref<HTMLButtonElement>;
  onToggleScan: () => void;
  onChoose: (sign: Sign) => void;
};

export default function EventDetails({
  scanState,
  choice,
  scanButton,
  onToggleScan,
  onChoose,
}: Props) {
  const scanning = scanState === "scanning";
  const admitted = scanState === "admitted";

  return (
    <div className={styles.kiosk} data-scan-state={scanState}>
      <div className={styles.kioskHardware} aria-hidden="true" />
      <div className={styles.kioskScreen}>
        <p className={styles.passHeading}>
          {scanning ? "Scanning…" : "Phone pass"}
        </p>
        <div className={styles.viewfinder}>
          <Scan className={styles.viewfinderCorners} aria-hidden="true" />
          {admitted ? (
            <p className={styles.scanResult}>
              <Check size={20} aria-hidden="true" />
              You&apos;re in.
            </p>
          ) : (
            <QrCode className={styles.passCode} aria-hidden="true" />
          )}
          {scanning && (
            <span
              className={styles.scanBeam}
              style={{ animationDuration: `${scanDuration}ms` }}
              aria-hidden="true"
            />
          )}
        </div>
        <Button
          ref={scanButton}
          type="button"
          className={styles.scan}
          aria-disabled={scanning}
          onClick={onToggleScan}
        >
          {admitted ? "Un scan" : "Scan"}
        </Button>
        {admitted && (
          <details className={styles.kioskCheck}>
            <summary>Check displays</summary>
            <p>
              Doors moved to {doorsTime}. Which display still shows the old
              time?
            </p>
            <fieldset className={styles.answers}>
              <legend className="sr-only">
                Which still shows the old doors time?
              </legend>
              <Button
                type="button"
                variant="outline"
                aria-pressed={choice === "door"}
                onClick={() => onChoose("door")}
              >
                Door sign <strong>{doorsTime}</strong>
              </Button>
              <Button
                type="button"
                variant="outline"
                aria-pressed={choice === "staff"}
                onClick={() => onChoose("staff")}
              >
                Staff display <strong>{staffTime}</strong>
              </Button>
            </fieldset>
            <output className={styles.feedback}>
              {choice === "staff"
                ? `You found it. The staff display still says ${staffTime} even though doors moved to ${doorsTime}.`
                : choice === "door"
                  ? "The door sign is correct. Check what the staff display says."
                  : ""}
            </output>
          </details>
        )}
      </div>
    </div>
  );
}
