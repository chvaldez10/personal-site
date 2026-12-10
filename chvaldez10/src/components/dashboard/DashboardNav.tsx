"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/buttons/button";
import SignOut from "@/components/auth/SignOut";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/tech-finds", label: "Tech Finds" },
  { href: "/dashboard/projects", label: "Projects" },
  { href: "/dashboard/k-pop", label: "K-pop" },
  { href: "/dashboard/workouts", label: "Shadowboxing sessions" },
  { href: "/dashboard/tutoring-inquiries", label: "Tutoring inquiries" },
];

type DashboardNavProps = { mobile?: boolean; className?: string };

function NavLinks({ mobile = false, className }: DashboardNavProps) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Dashboard"
      className={cn(
        "-mx-1 flex min-h-16 flex-1 flex-col gap-1 overflow-y-auto p-1",
        className,
      )}
    >
      {links.map(({ href, label }) => {
        const active = pathname === href;
        const link = (
          <Link
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "block rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700",
              active
                ? "bg-orange-100 text-orange-950"
                : "text-gray-700 hover:bg-orange-50 hover:text-gray-950",
            )}
          >
            {label}
          </Link>
        );
        return mobile ? (
          <SheetClose asChild key={href}>
            {link}
          </SheetClose>
        ) : (
          <div key={href}>{link}</div>
        );
      })}
    </nav>
  );
}

export default function DashboardNav({
  mobile = false,
  className,
}: DashboardNavProps) {
  if (!mobile) return <NavLinks className={className} />;

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Open dashboard navigation"
        >
          <Menu aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="flex h-dvh w-64 max-w-[calc(100%_-_2rem)] flex-col overflow-y-auto bg-white text-gray-950 [@media(max-height:36rem)]:py-4"
      >
        <SheetHeader className="mb-8 shrink-0 text-left [@media(max-height:36rem)]:mb-0">
          <SheetTitle>Dashboard</SheetTitle>
        </SheetHeader>
        <NavLinks mobile className={className} />
        <div className="shrink-0 border-t border-orange-100 pt-5 [@media(max-height:36rem)]:pt-3">
          <SignOut />
        </div>
      </SheetContent>
    </Sheet>
  );
}
