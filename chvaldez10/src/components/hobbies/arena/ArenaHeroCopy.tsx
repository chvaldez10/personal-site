import { ArrowDown, ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { PublicLink } from "@/components/layout/PublicNavigation";
import { Button } from "@/components/ui/buttons/button";
import hero from "@/components/ui/scene-hero.module.css";
import { cn } from "@/lib/utils";
import styles from "./arena-hero.module.css";

export type ArenaHeroCopyProps = {
  title: string;
  destination: { href: string; label: string; primary?: boolean };
  action?: {
    label: string;
    icon: ReactNode;
    className?: string;
    onClick: () => void;
  };
  status?: string;
  children?: ReactNode;
};

export default function ArenaHeroCopy({
  title,
  destination,
  action,
  status,
  children,
}: ArenaHeroCopyProps) {
  return (
    <div className={styles.heroCopy}>
      <h1 className={hero.title}>
        {title}
        <span>.</span>
      </h1>
      {children}
      <div className={styles.actions}>
        {action && (
          <Button
            type="button"
            size="lg"
            className={cn(hero.primary, action.className)}
            onClick={action.onClick}
          >
            {action.icon}
            {action.label}
          </Button>
        )}
        <Button
          asChild
          variant="outline"
          size={destination.primary ? "lg" : "default"}
          className={destination.primary ? hero.primary : styles.stageButton}
        >
          <PublicLink href={destination.href}>
            <ArrowDown aria-hidden="true" />
            {destination.label}
          </PublicLink>
        </Button>
        {status && <output className={styles.status}>{status}</output>}
      </div>
      <PublicLink href="/#hobbies" className={styles.back} prefetch={false}>
        <ArrowLeft size={16} aria-hidden="true" />
        Back to hobbies
      </PublicLink>
    </div>
  );
}
