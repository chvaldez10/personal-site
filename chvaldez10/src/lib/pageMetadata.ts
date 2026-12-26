import type { Metadata } from "next";
import { venueImage } from "@/components/home/showcase/check-in/scenario";

export function pageMetadata({
  title,
  description,
  image = { src: venueImage, alt: "The event entrance on Christian Valdez’s site" },
}: {
  title: string;
  description: string;
  image?: { src: string; alt: string };
}): Metadata {
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: [{ url: image.src, alt: image.alt }],
    },
  };
}
