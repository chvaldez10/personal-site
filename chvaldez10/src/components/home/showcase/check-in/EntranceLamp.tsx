import { useTheme } from "next-themes";
import { Button } from "@/components/ui/buttons/button";
import styles from "./check-in.module.css";

export default function EntranceLamp() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={styles.lamp}
      title="Change site lighting"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <span className="sr-only dark:hidden">Switch to dark mode</span>
      <span className="sr-only hidden dark:block">Switch to light mode</span>
      <svg viewBox="0 0 36 44" aria-hidden="true">
        <path d="M14 1h8v10h-8z" fill="#433334" stroke="#ae8c78" />
        <path d="M14 4h8m-8 3h8" stroke="#1b1316" />
        <path
          d="M14 11C14 16 7 17 7 25a11 11 0 0 0 22 0c0-8-7-9-7-14Z"
          fill="currentColor"
          fillOpacity="0.32"
          stroke="currentColor"
        />
        <path
          d="m15 13 1 13 2-3 2 3 1-13M11 23q0-2 2-4"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1.6"
        />
      </svg>
    </Button>
  );
}
