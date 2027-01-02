"use client";

import { useState, type FormEvent } from "react";
import { useAction, useConvexAuth, useMutation } from "convex/react";
import { ConvexError } from "convex/values";
import { api } from "@convex/_generated/api";
import type { Id } from "@convex/_generated/dataModel";
import { Button } from "@/components/ui/buttons/button";
import { ResumeDialogButton } from "@/components/ui/buttons/PdfDialogButton";
import { hasValidPdfHeader } from "@/lib/pdf";
import DashboardField from "./DashboardField";
import DashboardSessionStatus from "./DashboardSessionStatus";
import { dashboardCardClass } from "./formStyles";

type UploadedResume = {
  storageId: Id<"_storage">;
  expectedStorageId: Id<"_storage"> | null;
};

export default function ResumePublisher() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const startResumeUpload = useMutation(api.siteAssets.startResumeUpload);
  const publishResume = useAction(api.siteAssets.publishResume);
  const [file, setFile] = useState<File | null>(null);
  const [uploadedResume, setUploadedResume] = useState<UploadedResume | null>(
    null,
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || pending) return;

    const form = event.currentTarget;
    setError("");
    setStatus("");
    setPending(true);

    try {
      if (!(await hasValidPdfHeader(file))) {
        setError("Choose a valid PDF up to 10 MiB.");
        return;
      }

      let upload = uploadedResume;
      if (!upload) {
        const { url, expectedStorageId } = await startResumeUpload({});
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/pdf" },
          body: file,
          signal: AbortSignal.timeout(60_000),
        });
        if (!response.ok) throw new Error("Upload failed");
        const result: unknown = await response.json();
        if (
          typeof result !== "object" ||
          result === null ||
          !("storageId" in result) ||
          typeof result.storageId !== "string" ||
          !result.storageId
        ) {
          throw new Error("Missing storage ID");
        }
        // Convex's upload endpoint returns a storage ID, validated again by publishResume.
        upload = {
          storageId: result.storageId as Id<"_storage">,
          expectedStorageId,
        };
        setUploadedResume(upload);
      }

      await publishResume(upload);
      form.reset();
      setFile(null);
      setUploadedResume(null);
      setStatus("Résumé published. The public dialog now uses this PDF.");
    } catch (cause) {
      if (cause instanceof ConvexError && typeof cause.data === "string") {
        setUploadedResume(null);
        setError(cause.data);
      } else {
        setError("Could not publish the résumé. Please try again.");
      }
    } finally {
      setPending(false);
    }
  }

  if (isLoading || !isAuthenticated)
    return <DashboardSessionStatus loading={isLoading} />;

  return (
    <section
      aria-labelledby="publish-resume-heading"
      className={`max-w-xl space-y-5 rounded-xl border bg-card p-4 sm:p-6 ${dashboardCardClass}`}
    >
      <div className="space-y-2">
        <h2 id="publish-resume-heading" className="text-lg font-semibold">
          Replace résumé
        </h2>
        <p className="text-sm text-muted-foreground">
          Publishing replaces the PDF visitors see and download from the résumé
          dialog.
        </p>
        <ResumeDialogButton variant="outline" aria-label="View current résumé">
          View current résumé
        </ResumeDialogButton>
      </div>
      <form onSubmit={submit} aria-busy={pending} className="space-y-4">
        <DashboardField
          label="Résumé PDF"
          name="resume"
          type="file"
          accept=".pdf,application/pdf"
          required
          disabled={pending}
          aria-describedby="resume-file-help"
          onChange={(event) => {
            setFile(event.currentTarget.files?.[0] ?? null);
            setUploadedResume(null);
            setError("");
            setStatus("");
          }}
        />
        <p id="resume-file-help" className="text-sm text-muted-foreground">
          PDF up to 10 MiB.
        </p>
        <Button type="submit" disabled={pending || !file}>
          {pending ? "Publishing…" : "Publish résumé"}
        </Button>
      </form>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <output className="text-sm text-muted-foreground">{status}</output>
    </section>
  );
}
