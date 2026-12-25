import Link from "next/link";
import { ArrowRight } from "lucide-react";

export default function OverviewSection({
  title,
  href,
}: {
  title: string;
  href: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <Link
        href={href}
        aria-label={`View all: ${title}`}
        className="inline-flex items-center gap-1 text-sm text-highlight hover:underline"
      >
        View all <ArrowRight size={15} aria-hidden="true" />
      </Link>
    </div>
  );
}
