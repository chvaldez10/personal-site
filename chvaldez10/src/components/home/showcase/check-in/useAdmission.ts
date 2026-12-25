import { useEffect, useState } from "react";
import {
  entranceStepDuration,
  floorArrows,
  scanDuration,
  type ScanState,
} from "./scenario";

export function useAdmission() {
  const [scanState, setScanState] = useState<ScanState>("ready");
  const [entranceStep, setEntranceStep] = useState(0);
  const scanned = scanState === "admitted";
  const visibleFloorArrows = Math.min(entranceStep, floorArrows.length);
  const entranceOpen = scanned && entranceStep > floorArrows.length;

  useEffect(() => {
    if (scanState !== "scanning") return;
    const timer = window.setTimeout(() => {
      setScanState("admitted");
      setEntranceStep(1);
    }, scanDuration);
    return () => window.clearTimeout(timer);
  }, [scanState]);

  useEffect(() => {
    if (!scanned || entranceOpen) return;
    const timer = window.setTimeout(
      () => setEntranceStep(entranceStep + 1),
      entranceStepDuration,
    );
    return () => window.clearTimeout(timer);
  }, [entranceOpen, entranceStep, scanned]);

  function scanTicket() {
    setScanState((state) => (state === "ready" ? "scanning" : state));
  }

  function resetTicket() {
    setEntranceStep(0);
    setScanState("ready");
  }

  return {
    scanState,
    scanned,
    visibleFloorArrows,
    entranceOpen,
    scanTicket,
    resetTicket,
  };
}
