import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import styles from "./delayed-loading-message.module.css";

export default function DelayedLoadingMessage({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <output className={cn(styles.message, className)}>{children}</output>;
}
