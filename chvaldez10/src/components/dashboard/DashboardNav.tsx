"use client";

import { dashboardSections } from "@/constants/dashboard";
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

const links = Object.values(dashboardSections);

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
      {links.map(({ href, title, icon: Icon }) => {
        const active = pathname === href;
        const link = (
          <Link
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-md px-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700",
              active
                ? "bg-orange-50 font-semibold text-orange-800"
                : "text-gray-700 hover:bg-tint hover:text-heading",
            )}
          >
            <Icon
              size={17}
              strokeWidth={1.75}
              aria-hidden="true"
              className="shrink-0"
            />
            {title}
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
        className="flex h-dvh w-72 max-w-[calc(100%_-_2rem)] flex-col overflow-y-auto bg-card text-heading [@media(max-height:36rem)]:py-4"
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
