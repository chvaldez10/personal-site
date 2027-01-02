"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { Button } from "./button";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

const loading = (
  <output className="block p-6 text-center text-sm text-muted-foreground">
    Loading preview…
  </output>
);

export default function PdfPreview({
  url,
  error,
}: {
  url: string;
  error: ReactNode;
}) {
  const scrollArea = useRef<HTMLElement>(null);
  const [width, setWidth] = useState(0);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);

  useEffect(() => {
    const area = scrollArea.current;
    if (!area) return;
    const measure = () => setWidth(Math.min(760, area.clientWidth - 24));
    const observer = new ResizeObserver(measure);
    observer.observe(area);
    measure();
    return () => observer.disconnect();
  }, []);

  function showPage(next: number) {
    setPage(next);
    scrollArea.current?.scrollTo(0, 0);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {pageCount > 0 && !previewFailed && (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b bg-card px-3 sm:px-5">
          <div className="flex items-center gap-1">
            {pageCount > 1 && (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Previous page"
                disabled={page === 1}
                onClick={() => showPage(page - 1)}
              >
                <ChevronLeft aria-hidden="true" />
              </Button>
            )}
            <span
              aria-live="polite"
              className="px-1 text-xs tabular-nums text-muted-foreground"
            >
              Page {page} of {pageCount}
            </span>
            {pageCount > 1 && (
              <Button
                variant="ghost"
                size="icon"
                aria-label="Next page"
                disabled={page === pageCount}
                onClick={() => showPage(page + 1)}
              >
                <ChevronRight aria-hidden="true" />
              </Button>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="h-10 min-w-0"
            onClick={() => {
              setZoomed(!zoomed);
              if (zoomed && scrollArea.current)
                scrollArea.current.scrollLeft = 0;
            }}
          >
            {zoomed ? (
              <ZoomOut aria-hidden="true" />
            ) : (
              <ZoomIn aria-hidden="true" />
            )}
            {zoomed ? "Fit width" : "Zoom in"}
          </Button>
        </div>
      )}
      <section
        ref={scrollArea}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Keyboard users need to scroll the PDF.
        tabIndex={0}
        aria-label="PDF preview"
        className="min-h-0 flex-1 overflow-auto overscroll-contain bg-brand-cream focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-700"
      >
        {previewFailed ? (
          error
        ) : (
          <Document
            file={url}
            className="grid w-max min-w-full justify-items-center p-3"
            suspense={false}
            loading={loading}
            error={error}
            externalLinkTarget="_blank"
            onLoadSuccess={({ numPages }) => setPageCount(numPages)}
            onLoadError={() => setPreviewFailed(true)}
            onSourceError={() => setPreviewFailed(true)}
            onPassword={() => setPreviewFailed(true)}
            onItemClick={({ pageNumber }) => showPage(pageNumber)}
          >
            {width > 0 && (
              <Page
                pageNumber={page}
                width={width}
                scale={zoomed ? Math.max(1.6, 680 / width) : 1}
                devicePixelRatio={Math.min(window.devicePixelRatio, 2)}
                className="bg-white shadow-sm ring-1 ring-black/10"
                loading={loading}
                error={error}
                onRenderError={() => setPreviewFailed(true)}
              />
            )}
          </Document>
        )}
      </section>
    </div>
  );
}
