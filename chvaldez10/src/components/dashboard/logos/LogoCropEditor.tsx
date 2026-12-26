"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import ReactCrop, { centerCrop, makeAspectCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { Button } from "@/components/ui/buttons/button";
import {
  cropImageFile,
  cropSize,
  drawCrop,
  fullImage,
  trimTransparent,
  type LogoCrop,
} from "@/lib/images/crop.client";
import { isSupportedImage } from "@/lib/images/upload.client";

export default function LogoCropEditor({
  src,
  file,
  area,
  onApply,
  onCancel,
}: {
  src: string;
  file: File;
  area?: LogoCrop;
  onApply: (file: File, area: LogoCrop) => void;
  onCancel: () => void;
}) {
  const instructions = useRef<HTMLParagraphElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const preview = useRef<HTMLCanvasElement>(null);
  const [bounds, setBounds] = useState(area?.bounds ?? fullImage);
  const [padding, setPadding] = useState(area?.padding ?? 0);
  const [aspect, setAspect] = useState<number>();
  const [dark, setDark] = useState(false);
  const [dimensions, setDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    instructions.current?.focus();
    instructions.current?.scrollIntoView({ block: "start" });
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

  const size =
    dimensions && bounds.width && bounds.height
      ? cropSize(dimensions, { bounds, padding }, file.type === "image/svg+xml")
      : null;
  const previewScale = size ? 160 / Math.max(1, size.width, size.height) : 1;
  useEffect(() => {
    if (loaded && preview.current && imageRef.current)
      drawCrop(preview.current, imageRef.current, { bounds, padding });
  }, [loaded, bounds, padding]);

  function trim() {
    if (!imageRef.current) return;
    try {
      const next = trimTransparent(imageRef.current);
      if (!next) {
        setError("This image is transparent.");
        return;
      }
      setAspect(undefined);
      setBounds(next);
      setError(
        next.width === 100 && next.height === 100
          ? "No transparent margins found."
          : "",
      );
    } catch {
      setError("Could not trim this image. Adjust the edges manually.");
    }
  }

  async function apply() {
    const image = imageRef.current;
    if (!image || applying || !loaded) return;

    setApplying(true);
    setError("");
    try {
      const crop = { bounds, padding };
      const cropped = await cropImageFile(image, file, crop);
      if (imageRef.current !== image) return;
      if (!cropped)
        setError("The crop is transparent. Include part of the logo.");
      else if (isSupportedImage(cropped)) onApply(cropped, crop);
      else setError("The cropped file is too large. Try a smaller area.");
    } catch {
      setError("Could not crop this image. Try a smaller area or cancel.");
    } finally {
      setApplying(false);
    }
  }

  return (
    <div className="min-w-0 space-y-3 rounded-lg border bg-card p-3">
      <p
        ref={instructions}
        tabIndex={-1}
        className="scroll-mt-4 text-sm text-gray-700"
      >
        Drag the edges to crop. Use the arrow keys for small adjustments.
      </p>
      {dimensions && (
        <fieldset disabled={!loaded || applying} className="space-y-3 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <fieldset
              aria-label="Aspect ratio"
              className="flex rounded-md bg-muted p-1"
            >
              {[undefined, 1, 2].map((ratio) => (
                <button
                  type="button"
                  key={ratio ?? "free"}
                  aria-pressed={ratio === aspect}
                  className="rounded px-3 py-1.5 text-sm aria-pressed:bg-card aria-pressed:shadow-sm cursor-pointer"
                  onClick={() => {
                    setError("");
                    setAspect(ratio);
                    if (ratio)
                      setBounds(
                        centerCrop(
                          makeAspectCrop(
                            { unit: "%", width: 100 },
                            ratio,
                            dimensions.width,
                            dimensions.height,
                          ),
                          dimensions.width,
                          dimensions.height,
                        ),
                      );
                  }}
                >
                  {ratio ? ratio + ":1" : "Free"}
                </button>
              ))}
            </fieldset>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="ml-auto min-w-0"
              onClick={() => {
                setBounds(fullImage);
                setAspect(undefined);
                setPadding(0);
                setError("");
              }}
            >
              Reset
            </Button>
          </div>
          <div
            className={
              dark
                ? "flex justify-center bg-zinc-800 p-3"
                : "flex justify-center bg-zinc-100 p-3"
            }
          >
            <ReactCrop
              crop={loaded ? bounds : undefined}
              aspect={aspect}
              ruleOfThirds
              onChange={(_, percent) => {
                setBounds(percent);
                setError("");
              }}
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
                style={{
                  width:
                    "min(80vw, " +
                    (32 * dimensions.width) / dimensions.height +
                    "svh)",
                  height: "auto",
                  aspectRatio: dimensions.width + "/" + dimensions.height,
                }}
                unoptimized
                onLoad={() => setLoaded(true)}
                onError={() =>
                  setError("Could not open this image for cropping.")
                }
              />
            </ReactCrop>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={trim}>
              Trim edges
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setDark(!dark)}
            >
              {dark ? "Light backdrop" : "Dark backdrop"}
            </Button>
          </div>
          <div className="flex items-center gap-3">
            <div
              className={
                "flex size-16 shrink-0 items-center justify-center rounded-md border " +
                (dark ? "bg-zinc-800" : "bg-white")
              }
            >
              {size && (
                <canvas
                  ref={preview}
                  width={Math.max(1, Math.round(size.width * previewScale))}
                  height={Math.max(1, Math.round(size.height * previewScale))}
                  aria-label="Crop preview"
                  className="max-h-full max-w-full object-contain"
                />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <label className="block text-sm">
                Padding {padding}%
                <input
                  type="range"
                  min={0}
                  max={25}
                  value={padding}
                  className="block w-full accent-orange-700"
                  onChange={(event) => setPadding(event.target.valueAsNumber)}
                />
              </label>
              {size && (
                <p className="text-xs tabular-nums text-muted-foreground">
                  {size.width} × {size.height} px
                </p>
              )}
            </div>
          </div>
        </fieldset>
      )}
      {["image/gif", "image/svg+xml", "image/webp"].includes(file.type) && (
        <p className="text-xs text-gray-600">
          Cropping saves a still image. Use the original to keep the source
          format.
        </p>
      )}
      {error && <output className="block text-sm text-red-700">{error}</output>}
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          onClick={() => void apply()}
          disabled={!loaded || applying || !size?.width || !size.height}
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
