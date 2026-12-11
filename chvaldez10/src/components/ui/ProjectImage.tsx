"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";
import { publicWebUrl } from "@/lib/links";

type ProjectImageProps = {
  src: string;
  sizes: string;
  quality?: number;
};

function ProjectImageSource({ src, sizes, quality }: ProjectImageProps) {
  const [failed, setFailed] = useState(false);
  const [useOriginal, setUseOriginal] = useState(false);
  const local = src.startsWith("/") && !src.startsWith("//");
  const source = local ? src : publicWebUrl(src);
  const optimizedRemote = Boolean(
    source &&
      /^https:\/\/images\.unsplash\.com\/photo-[^/?#]+(?:[?#]|$)/.test(source),
  );
  const unoptimized = !local && (!optimizedRemote || useOriginal);

  if (!source || failed) {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 grid place-items-center text-orange-900/50"
      >
        <ImageOff className="size-6" />
      </div>
    );
  }

  return (
    <Image
      key={unoptimized ? "original" : "optimized"}
      src={source}
      alt=""
      fill
      sizes={sizes}
      quality={quality}
      className="object-cover"
      unoptimized={unoptimized}
      onError={() => {
        if (optimizedRemote && !useOriginal) setUseOriginal(true);
        else setFailed(true);
      }}
    />
  );
}

export default function ProjectImage(props: ProjectImageProps) {
  return <ProjectImageSource key={props.src} {...props} />;
}
