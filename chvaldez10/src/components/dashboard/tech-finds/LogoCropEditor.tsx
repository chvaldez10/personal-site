"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import ReactCrop, { type PercentCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { Button } from "@/components/ui/buttons/button";
import { cropImageFile } from "@/lib/images/crop.client";
import { isSupportedImage } from "@/lib/images/upload.client";

const initialArea: PercentCrop = {
  unit: "%",
  x: 10,
  y: 10,
  width: 80,
  height: 80,
};

export default function LogoCropEditor({
  src,
  file,
  area,
  onApply,
  onCancel,
}: {
  src: string;
  file: File;
  area?: PercentCrop;
  onApply: (file: File, area: PercentCrop) => void;
  onCancel: () => void;
}) {
  const instructions = useRef<HTMLParagraphElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [crop, setCrop] = useState(area ?? initialArea);
  const [dimensions, setDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    instructions.current?.focus();
  }, []);

  useEffect(() => {
    let active = true;
    const source = new window.Image();
    source.src = src;
    void source.decode().then(
      () => {
        if (active)
          setDimensions({
            width: source.naturalWidth,
            height: source.naturalHeight,
          });
      },
      () => {
        if (active) setError("Could not open this image for cropping.");
      },
    );
    return () => {
      active = false;
    };
  }, [src]);

  async function apply() {
    const image = imageRef.current;
    if (!image || applying || !loaded) return;

    setApplying(true);
    setError("");
    try {
      const cropped = await cropImageFile(image, file, crop);
      if (imageRef.current !== image) return;
      if (isSupportedImage(cropped)) onApply(cropped, crop);
      else setError("The cropped file is too large. Try a smaller area.");
    } catch {
      setError("Could not crop this image. Try a smaller area or cancel.");
    } finally {
      setApplying(false);
    }
  }

  return (
    <div className="space-y-2 rounded-md border border-orange-200 bg-brand-cream p-2">
      <p ref={instructions} tabIndex={-1} className="text-sm text-gray-700">
        Move or resize the crop area.
      </p>
      {dimensions && (
        <div className="flex justify-center">
          <ReactCrop
            crop={loaded ? crop : undefined}
            onChange={(_, percent) => setCrop(percent)}
            disabled={!loaded || applying}
            minWidth={8}
            minHeight={8}
            keepSelection
          >
            <Image
              ref={imageRef}
              src={src}
              alt="Original logo"
              width={dimensions.width}
              height={dimensions.height}
              className="block max-w-full object-contain"
              style={{ width: "auto", height: "auto", maxHeight: "35svh" }}
              unoptimized
              onLoad={() => setLoaded(true)}
              onError={() =>
                setError("Could not open this image for cropping.")
              }
            />
          </ReactCrop>
        </div>
      )}
      {["image/gif", "image/svg+xml", "image/webp"].includes(file.type) && (
        <p className="text-xs text-gray-600">
          The crop is saved as a still image.
        </p>
      )}
      {error && <output className="block text-sm text-red-700">{error}</output>}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          onClick={() => void apply()}
          disabled={!loaded || applying || !crop.width || !crop.height}
        >
          {applying ? "Applying…" : "Apply crop"}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={onCancel}>
          Cancel crop
        </Button>
      </div>
    </div>
  );
}
