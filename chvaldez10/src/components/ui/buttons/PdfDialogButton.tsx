"use client";

import React from "react";
import dynamic from "next/dynamic";
import { ArrowUpRight, Download } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FaFilePdf } from "react-icons/fa";
import { Button, type ButtonProps } from "./button";
import { cn } from "@/lib/utils";

const previewError = (
  <p role="alert" className="p-6 text-center text-sm text-muted-foreground">
    The preview is unavailable. Open or download the PDF above.
  </p>
);

const PdfPreview = dynamic(() => import("./PdfPreview"), {
  ssr: false,
  loading: () => (
    <output className="block p-6 text-center text-sm text-muted-foreground">
      Loading preview…
    </output>
  ),
});

class PreviewBoundary extends React.Component<
  { children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? previewError : this.props.children;
  }
}

interface PdfDialogButtonProps extends ButtonProps {
  pdfUrl?: string;
  downloadUrl?: string;
  label: string;
  description?: string;
}

const PdfDialogButton = React.forwardRef<
  HTMLButtonElement,
  PdfDialogButtonProps
>(({ pdfUrl, downloadUrl, label, description, children, ...props }, ref) => (
  <Dialog>
    <DialogTrigger asChild>
      <Button
        {...props}
        ref={ref}
        className={cn("cursor-pointer", props.className)}
        aria-label={props["aria-label"] || label}
      >
        <FaFilePdf aria-hidden="true" />
        {children || <span className="sr-only">{label}</span>}
      </Button>
    </DialogTrigger>
    <DialogContent
      disableDefaultAnimation
      overlayClassName="bg-black/55"
      closeClassName="right-3 top-[calc(env(safe-area-inset-top)+0.5rem)] grid size-11 place-items-center rounded-lg data-[state=open]:bg-transparent hover:data-[state=open]:bg-accent sm:top-2"
      className="flex h-dvh max-w-none flex-col gap-0 overflow-hidden border-0 bg-card p-0 pb-[env(safe-area-inset-bottom)] sm:h-[90dvh] sm:max-w-[min(56rem,calc(100%-2rem))] sm:rounded-xl sm:border sm:pb-0"
    >
      <DialogHeader className="shrink-0 space-y-2 border-b px-4 pt-[calc(env(safe-area-inset-top)+1rem)] pb-3 text-left sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:space-y-0 sm:px-6 sm:pt-3 sm:pr-17">
        <DialogTitle className="pr-12 text-xl text-heading sm:pr-0">
          {label}
        </DialogTitle>
        <DialogDescription className="sr-only">
          {description ||
            "Read the PDF preview, open it in a new tab, or download it."}
        </DialogDescription>
        {pdfUrl && (
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="ghost" size="sm" className="h-10 min-w-0">
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${label} in a new tab`}
              >
                Open {label} <ArrowUpRight aria-hidden="true" />
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-10 min-w-0"
            >
              <a
                href={downloadUrl || pdfUrl}
                download
                aria-label={`Download ${label}`}
              >
                <Download aria-hidden="true" /> Download
              </a>
            </Button>
          </div>
        )}
      </DialogHeader>
      {pdfUrl ? (
        <PreviewBoundary>
          <PdfPreview key={pdfUrl} url={pdfUrl} error={previewError} />
        </PreviewBoundary>
      ) : (
        <p className="p-6 text-sm text-muted-foreground">No PDF available.</p>
      )}
    </DialogContent>
  </Dialog>
));
PdfDialogButton.displayName = "PdfDialogButton";

function ResumeDialogButton(props: ButtonProps) {
  return (
    <PdfDialogButton
      {...props}
      pdfUrl="/api/resume"
      downloadUrl="/api/resume?download=1"
      label="Resume"
    />
  );
}

export { PdfDialogButton, ResumeDialogButton };
