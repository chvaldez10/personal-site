import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { dashboardSections } from "@/constants/dashboard";
import { Button } from "@/components/ui/buttons/button";

export default function DashboardHeading({
  section,
}: {
  section: keyof typeof dashboardSections;
}) {
  const page = dashboardSections[section];
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-5">
      <h1 className="text-3xl font-semibold tracking-tight">{page.title}</h1>
      {"preview" in page && (
        <Button asChild variant="ghost" className="text-muted-foreground">
          <Link href={page.preview}>
            View page <ArrowUpRight aria-hidden="true" />
          </Link>
        </Button>
      )}
    </div>
  );
}
