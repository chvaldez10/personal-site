import { Check, QrCode, Scan } from "lucide-react";
import type { Ref } from "react";
import { Button } from "@/components/ui/buttons/button";
import { scanDuration, type ScanState } from "./scenario";
import styles from "./check-in.module.css";

type Props = {
  scanState: ScanState;
  scanButton: Ref<HTMLButtonElement>;
  onToggleScan: () => void;
};

export default function EventDetails({
  scanState,
  scanButton,
  onToggleScan,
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
          {admitted ? (
            <p className={styles.scanResult}>
              <Check aria-hidden="true" />
              <span>You&apos;re in.</span>
            </p>
          ) : (
            <>
              <Scan className={styles.viewfinderCorners} aria-hidden="true" />
              <QrCode className={styles.passCode} aria-hidden="true" />
            </>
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
      </div>
    </div>
  );
}
