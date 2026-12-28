import RouteLoading from "@/components/layout/RouteLoading";

export default function Loading() {
  return (
    <RouteLoading
      message="Loading the K-pop setlist…"
      className="min-h-svh pt-[calc(var(--site-nav-height)+3rem)]"
    />
  );
}
