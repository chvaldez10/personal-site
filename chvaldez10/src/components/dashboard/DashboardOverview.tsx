"use client";

import Link from "next/link";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { useConvexAuth, usePaginatedQuery, useQuery } from "convex/react";
import { api } from "@convex/_generated/api";
import { dashboardSections as sections } from "@/constants/dashboard";
import { Button } from "@/components/ui/buttons/button";
import { ResumeDialogButton } from "@/components/ui/buttons/PdfDialogButton";
import DashboardSessionStatus from "./DashboardSessionStatus";
import TutoringInquiryManager from "./TutoringInquiryManager";
import SavedWorkoutManager from "./SavedWorkoutManager";

function SiteContent() {
  const projects = usePaginatedQuery(
    api.projects.pageForAdmin,
    {},
    { initialNumItems: 4 },
  );
  const brands = usePaginatedQuery(
    api.brandLogos.pageForAdmin,
    {},
    { initialNumItems: 4 },
  );
  const groups = useQuery(api.kpop.listGroupsForOwner, {});
  const rows = [
    {
      section: sections.projects,
      detail:
        projects.status === "LoadingFirstPage"
          ? null
          : projects.results.map((item) => item.projectName).join(" · ") ||
            "No projects yet",
    },
    {
      section: sections.resume,
      detail: "Replace the PDF in the public résumé dialog",
    },
    {
      section: sections.showpass,
      detail: "Calgary events, ticket types and fetch times",
    },
    {
      section: sections.brands,
      detail:
        brands.status === "LoadingFirstPage"
          ? null
          : brands.results
              .map((item) => item.label || item.alt || "Untitled logo")
              .join(" · ") || "No brands yet",
    },
    {
      section: sections.music,
      detail:
        groups === undefined
          ? null
          : groups.map((group) => group.name).join(" · ") || "No groups yet",
    },
  ];

  return (
    <section>
      <h2 className="mb-3 text-lg font-semibold tracking-tight">
        Site content
      </h2>
      <ul className="divide-y rounded-xl border">
        {rows.map(({ section, detail }) => {
          const { href, title, icon: Icon } = section;
          return (
            <li key={href} className="flex items-center gap-1 pr-2 sm:pr-4">
              <Link
                href={href}
                className="group flex min-w-0 flex-1 items-center gap-3 rounded-lg px-3 py-4 hover:bg-tint focus-visible:outline-orange-700 sm:gap-5 sm:px-5"
              >
                <Icon
                  size={20}
                  strokeWidth={1.7}
                  className="shrink-0 text-highlight"
                  aria-hidden="true"
                />
                <div className="grid min-w-0 flex-1 items-center gap-1 sm:grid-cols-[8rem_minmax(0,1fr)]">
                  <span className="font-semibold">{title}</span>
                  <span className="truncate text-sm text-muted-foreground">
                    {detail ?? "Loading…"}
                  </span>
                </div>
                <ChevronRight
                  size={16}
                  aria-hidden="true"
                  className="shrink-0 text-muted-foreground group-hover:text-highlight"
                />
              </Link>
              {"preview" in section ? (
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground max-sm:size-9 max-sm:min-w-0"
                >
                  <Link
                    href={section.preview}
                    aria-label={`View ${title} on the site`}
                  >
                    <span className="hidden sm:inline">View</span>
                    <ArrowUpRight aria-hidden="true" />
                  </Link>
                </Button>
              ) : (
                <ResumeDialogButton
                  variant="ghost"
                  size="sm"
                  aria-label="View résumé on the site"
                  className="flex-row-reverse text-muted-foreground max-sm:size-9 max-sm:min-w-0"
                >
                  <span className="hidden sm:inline">View</span>
                </ResumeDialogButton>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function DashboardOverview() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  if (isLoading || !isAuthenticated)
    return <DashboardSessionStatus loading={isLoading} />;

  return (
    <>
      <SiteContent />
      <div className="grid items-start gap-8 xl:grid-cols-2 xl:gap-12">
        <TutoringInquiryManager preview />
        <SavedWorkoutManager preview />
      </div>
    </>
  );
}
