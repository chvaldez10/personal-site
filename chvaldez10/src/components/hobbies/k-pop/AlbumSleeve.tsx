import type { AlbumPaint } from "@/lib/kpop/album";
import Image from "next/image";
import { useState } from "react";
import styles from "./album-sleeve.module.css";

export default function AlbumSleeve({
  name,
  color,
  palette,
  logoUrl,
  onLogoLoad,
}: {
  name: string;
  color: string;
  palette?: AlbumPaint;
  logoUrl?: string;
  onLogoLoad?: (image: HTMLImageElement) => void;
}) {
  const [loaded, setLoaded] = useState(false);
  const style = palette
    ? {
        color: palette.base,
        "--light": palette.light,
        "--shade": palette.shade,
        "--glow": palette.glow,
      }
    : { color };
  return (
    <div className={styles.cover} style={style}>
      {logoUrl && (
        <Image
          src={logoUrl}
          alt=""
          fill
          unoptimized
          crossOrigin="anonymous"
          className="object-contain p-[12%] drop-shadow-sm"
          loading="eager"
          style={{ opacity: loaded ? 1 : 0 }}
          onLoad={(event) => {
            setLoaded(true);
            onLogoLoad?.(event.currentTarget);
          }}
          onError={() => setLoaded(false)}
        />
      )}
      {!loaded && <span>{name}</span>}
    </div>
  );
}

export function AlbumDisc({
  palette,
  className,
}: {
  palette?: AlbumPaint;
  className: string;
}) {
  const style = palette
    ? { color: palette.disc, "--disc": palette.disc }
    : undefined;
  return <div className={`${styles.disc} ${className}`} style={style} />;
}
