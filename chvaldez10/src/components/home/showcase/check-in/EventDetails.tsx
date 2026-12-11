import { ArrowRight, Check, QrCode } from "lucide-react";
import type { Ref } from "react";
import { Button } from "@/components/ui/buttons/button";
import { doorsTime, staffTime, type Sign } from "./scenario";
import styles from "./check-in.module.css";

type Props = {
  scanned: boolean;
  choice: Sign | null;
  scanButton: Ref<HTMLButtonElement>;
  enterLink: Ref<HTMLAnchorElement>;
  onScan: () => void;
  onChoose: (sign: Sign) => void;
  onRetry: () => void;
};

export default function EventDetails({
  scanned,
  choice,
  scanButton,
  enterLink,
  onScan,
  onChoose,
  onRetry,
}: Props) {
  if (!scanned) {
    return (
      <div className={styles.pass}>
        <div className={styles.passScreen}>
          <p className={styles.passHeading}>Phone pass</p>
          <QrCode className={styles.passCode} aria-hidden="true" />
          <Button
            ref={scanButton}
            type="button"
            className={styles.scan}
            onClick={onScan}
          >
            Scan phone pass
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.result}>
      <h2 className={styles.resultHeading}>
        <Check aria-hidden="true" /> You&apos;re in.
      </h2>
      <Button asChild className={styles.enter}>
        <a ref={enterLink} href="#tech-finds">
          Enter the site <ArrowRight aria-hidden="true" />
        </a>
      </Button>
      <p>Doors moved to {doorsTime}. Which display still shows the old time?</p>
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
      <Button
        type="button"
        variant="link"
        className={styles.retry}
        onClick={onRetry}
      >
        Try again
      </Button>
    </div>
  );
}
