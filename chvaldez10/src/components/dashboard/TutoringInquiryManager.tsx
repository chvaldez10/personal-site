"use client";

import { useState } from "react";
import DashboardSessionStatus from "@/components/dashboard/DashboardSessionStatus";
import { useConvexAuth, useMutation, usePaginatedQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { dashboardSections } from "@/constants/dashboard";
import OverviewSection from "./OverviewSection";
import { useRowAction } from "./useRowAction";
import { Button } from "@/components/ui/buttons/button";
import PaginatedListFooter from "@/components/ui/PaginatedListFooter";

type InquiryStatus = "new" | "contacted" | "closed";
const statuses: InquiryStatus[] = ["new", "contacted", "closed"];

export default function TutoringInquiryManager({
  preview = false,
}: {
  preview?: boolean;
}) {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const [status, setStatus] = useState<InquiryStatus>("new");
  const action = useRowAction();
  const {
    results: inquiries,
    status: pageStatus,
    loadMore,
  } = usePaginatedQuery(
    api.tutoringInquiries.pageForOwner,
    isAuthenticated ? { status } : "skip",
    { initialNumItems: preview ? 3 : 20 },
  );
  const setInquiryStatus = useMutation(api.tutoringInquiries.setStatus);
  const removeInquiry = useMutation(api.tutoringInquiries.remove);

  async function update(
    id: (typeof inquiries)[number]["_id"],
    nextStatus: InquiryStatus,
  ) {
    await action.run(
      id,
      () => setInquiryStatus({ id, status: nextStatus }),
      "Inquiry marked " + nextStatus + ".",
      "Could not update the inquiry. Please try again.",
    );
  }

  async function remove(id: (typeof inquiries)[number]["_id"]) {
    if (!window.confirm("Delete this inquiry permanently?")) return;
    await action.run(
      id,
      () => removeInquiry({ id }),
      "Inquiry deleted.",
      "Could not delete the inquiry. Please try again.",
    );
  }

  if (isLoading || !isAuthenticated)
    return <DashboardSessionStatus loading={isLoading} />;

  return (
    <section className="min-w-0 space-y-4">
      {preview ? (
        <OverviewSection
          title="New tutoring inquiries"
          href={dashboardSections.inquiries.href}
        />
      ) : (
        <div
          className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1 sm:w-fit sm:grid-cols-[repeat(3,var(--button-min-width))]"
          aria-label="Filter inquiries"
        >
          {statuses.map((item) => (
            <Button
              key={item}
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setStatus(item)}
              aria-pressed={status === item}
              className="rounded-md capitalize text-muted-foreground hover:text-heading aria-pressed:bg-card aria-pressed:text-heading aria-pressed:shadow-sm max-sm:min-w-0 max-sm:px-1"
            >
              {item}
            </Button>
          ))}
        </div>
      )}
      {pageStatus === "LoadingFirstPage" ? (
        <p>Loading inquiries…</p>
      ) : inquiries.length === 0 ? (
        <p>No {status} inquiries.</p>
      ) : (
        <ul className={preview ? "divide-y" : "grid gap-4"}>
          {inquiries.map((inquiry) => (
            <li
              key={inquiry._id}
              aria-busy={action.pending(inquiry._id)}
              className={
                preview
                  ? "min-w-0 wrap-anywhere py-4 first:pt-0"
                  : "min-w-0 wrap-anywhere rounded-xl border bg-background p-5"
              }
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold">{inquiry.contactName}</h3>
                  <a
                    className="underline"
                    href={`mailto:${encodeURIComponent(inquiry.email)}`}
                  >
                    {inquiry.email}
                  </a>
                </div>
                <time
                  className="text-sm text-muted-foreground"
                  dateTime={new Date(inquiry._creationTime).toISOString()}
                >
                  {new Date(inquiry._creationTime).toLocaleDateString()}
                </time>
              </div>
              <p className="mt-3 text-sm font-medium">
                Grade {inquiry.grade} ·{" "}
                {inquiry.subject === "both"
                  ? "Math and science"
                  : inquiry.subject}
              </p>
              {preview ? (
                <details className="mt-2 text-sm">
                  <summary className="cursor-pointer text-highlight">
                    Read message
                  </summary>
                  <p className="mt-2 whitespace-pre-wrap">{inquiry.message}</p>
                </details>
              ) : (
                <p className="mt-2 whitespace-pre-wrap text-sm">
                  {inquiry.message}
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                {statuses
                  .filter(
                    (item) =>
                      item !== inquiry.status &&
                      (!preview || item === "contacted"),
                  )
                  .map((item) => (
                    <Button
                      key={item}
                      size="sm"
                      type="button"
                      variant="outline"
                      disabled={action.pending(inquiry._id)}
                      onClick={() => void update(inquiry._id, item)}
                      className="capitalize"
                    >
                      Mark {item}
                    </Button>
                  ))}
                {!preview && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    disabled={action.pending(inquiry._id)}
                    onClick={() => void remove(inquiry._id)}
                  >
                    Delete
                  </Button>
                )}
              </div>
              {action.error(inquiry._id) && (
                <p role="alert" className="mt-2 text-sm text-red-700">
                  {action.error(inquiry._id)}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
      {!preview && (
        <PaginatedListFooter
          status={pageStatus}
          count={inquiries.length}
          itemLabel="inquiries"
          onLoadMore={() => loadMore(20)}
        />
      )}
    </section>
  );
}
