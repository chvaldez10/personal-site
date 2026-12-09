"use client";
import { useCallback, useRef, useState } from "react";
import { useConvexAuth, usePaginatedQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import LogoUploadForm from "./LogoUploadForm";
import LogoList from "./LogoList";
import PaginatedListFooter from "@/components/ui/PaginatedListFooter";
import DashboardSessionStatus from "../DashboardSessionStatus";
import LogoToast from "./LogoToast";

export default function LogoManager() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const [toasts, setToasts] = useState<
    { id: number; message: string; success: boolean }[]
  >([]);
  const nextToastId = useRef(0);
  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  function notify(message: string, success = true) {
    const toast = { id: nextToastId.current++, message, success };
    setToasts((current) => [...current.slice(-2), toast]);
  }

  // Wait for browser authentication before reading private records.
  const {
    results: logos,
    status,
    loadMore,
  } = usePaginatedQuery(
    api.brandLogos.pageForAdmin,
    isAuthenticated ? {} : "skip",
    { initialNumItems: 20 },
  );
  if (isLoading || !isAuthenticated)
    return <DashboardSessionStatus loading={isLoading} />;
  return (
    <>
      <div className="space-y-8">
        <LogoUploadForm onAdded={() => notify("Brand added.")} />
        <div>
          <LogoList
            logos={status === "LoadingFirstPage" ? undefined : logos}
            onEditComplete={(saved) =>
              notify(saved ? "Brand updated." : "No changes to save.", saved)
            }
            onDeleted={() => notify("Brand deleted.")}
          />
          <PaginatedListFooter
            status={status}
            count={logos.length}
            itemLabel="logos"
            onLoadMore={() => loadMore(20)}
          />
        </div>
      </div>
      <div
        aria-live="polite"
        aria-relevant="additions"
        className="pointer-events-none fixed top-[max(1rem,env(safe-area-inset-top))] right-4 z-[60] flex w-fit max-w-[calc(100%-2rem)] flex-col items-end gap-2 sm:right-6"
      >
        {toasts.map((toast) => (
          <LogoToast key={toast.id} {...toast} onDismiss={dismissToast} />
        ))}
      </div>
    </>
  );
}
