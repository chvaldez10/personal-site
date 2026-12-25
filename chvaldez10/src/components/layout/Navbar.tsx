"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { scroller } from "react-scroll";
import { RiMenu5Fill } from "react-icons/ri";
import { Button } from "@/components/ui/buttons/button";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { navlinks } from "@/constants/navlinks";
import styles from "./navbar.module.css";

function subscribeScroll(notify: () => void) {
  window.addEventListener("scroll", notify, { passive: true });
  return () => window.removeEventListener("scroll", notify);
}

function isScrolled() {
  return window.scrollY > 0;
}

function NavbarLogo() {
  return (
    <Link
      href="/"
      className="hover-scale-effect"
      aria-label="Christian Valdez home"
    >
      <Image
        src="/images/rice-bowl.png"
        alt=""
        width={48}
        height={48}
        quality={100}
      />
    </Link>
  );
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const scrolled = useSyncExternalStore(
    subscribeScroll,
    isScrolled,
    () => false,
  );
  const overEntrance =
    !scrolled && ["/", "/hobbies/mma", "/hobbies/k-pop"].includes(pathname);
  function scrollToSection(
    event: { preventDefault: () => void },
    section: string,
    duration: number,
  ) {
    if (window.location.pathname !== "/" || !document.getElementById(section))
      return;
    event.preventDefault();
    window.history.pushState(null, "", "/#" + section);
    scroller.scrollTo(section, { smooth: true, duration, offset: -80 });
  }
  return (
    <header
      data-over-entrance={overEntrance}
      className={`${styles.navbar} fixed top-0 z-50 flex h-20 w-full shrink-0 items-center border-b border-orange-100/80 bg-[#fffaf1]/90 px-4 shadow-sm shadow-orange-950/5 backdrop-blur-md md:px-6`}
    >
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className={`${styles.mobileTrigger} md:hidden`}
          >
            <RiMenu5Fill className="h-6 w-6" aria-hidden="true" />
            <span className="sr-only">Toggle navigation menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left">
          <SheetTitle className="sr-only">Site navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Explore the sections of Christian's personal site.
          </SheetDescription>
          <NavbarLogo />
          <nav
            aria-label="Mobile"
            className="grid gap-4 py-6 text-center md:text-left"
          >
            {navlinks.map(({ href, label }) => (
              <Link
                key={href}
                aria-label={label}
                href={"/#" + href}
                style={{ textDecoration: "none" }}
                onClick={() => setMobileOpen(false)}
                onNavigate={(event) => scrollToSection(event, href, 300)}
                className={
                  styles.clientNavbar +
                  " flex w-full items-center text-lg font-semibold"
                }
                data-replace={label}
              >
                <span>{label}</span>
              </Link>
            ))}
          </nav>
        </SheetContent>
      </Sheet>
      <div className="mx-auto hidden items-center gap-4 md:flex">
        <NavbarLogo />
        <nav aria-label="Main" className="flex">
          {navlinks.map(({ href, label }) => (
            <Link
              key={href}
              aria-label={label}
              href={"/#" + href}
              onNavigate={(event) => scrollToSection(event, href, 700)}
              style={{ textDecoration: "none" }}
              className={
                styles.clientNavbar +
                " inline-flex items-center rounded-md px-4 text-center text-sm font-medium"
              }
              data-replace={label}
            >
              <span>{label}</span>
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
