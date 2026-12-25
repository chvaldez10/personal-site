"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { sectionScrollOffset } from "@/lib/sectionScroll";
import { scroller } from "react-scroll";
import { RiMenu5Fill } from "react-icons/ri";
import { Button } from "@/components/ui/buttons/button";
import {
  Sheet,
  SheetClose,
  SheetTrigger,
  SheetContent,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { hobbies } from "@/constants/hobbies";
import { navlinks } from "@/constants/navlinks";
import styles from "./navbar.module.css";

function subscribeScroll(notify: () => void) {
  window.addEventListener("scroll", notify, { passive: true });
  return () => window.removeEventListener("scroll", notify);
}

function isScrolled() {
  return window.scrollY > 0;
}

function visibleSection() {
  // The contact footer may be too short to reach the top of the viewport.
  const atBottom =
    window.scrollY + window.innerHeight >=
    document.documentElement.scrollHeight - 1;
  const marker = atBottom ? window.innerHeight : window.innerHeight / 3;
  return navlinks.findLast(({ href }) => {
    const section = document.getElementById(href);
    return section && section.getBoundingClientRect().top <= marker;
  })?.href;
}

function NavbarLogo() {
  return (
    <Image
      src="/images/rice-bowl.png"
      alt=""
      width={48}
      height={48}
      quality={100}
    />
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const [currentSection, setCurrentSection] = useState<string>();
  const scrolled = useSyncExternalStore(
    subscribeScroll,
    isScrolled,
    () => false,
  );
  const overEntrance =
    !scrolled &&
    (pathname === "/" || hobbies.some(({ href }) => href === pathname));
  function scrollToSection(
    event: { preventDefault: () => void },
    section: string,
    duration: number,
  ) {
    if (window.location.pathname !== "/" || !document.getElementById(section))
      return;
    event.preventDefault();
    window.history.pushState(null, "", "/#" + section);
    scroller.scrollTo(section, {
      smooth: true,
      duration,
      offset: -sectionScrollOffset(),
    });
  }
  return (
    <header
      data-over-entrance={overEntrance}
      className={`${styles.navbar} fixed top-0 z-50 flex h-(--site-nav-height) w-full shrink-0 items-center border-b border-orange-100/80 bg-[#fffaf1]/90 dark:bg-background/90 px-4 shadow-sm shadow-orange-950/5 backdrop-blur-md md:px-6`}
    >
      <Sheet
        onOpenChange={(open) => {
          if (open)
            setCurrentSection(pathname === "/" ? visibleSection() : undefined);
        }}
      >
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
        <SheetContent side="left" className={styles.drawer}>
          <SheetTitle className="sr-only">Site navigation</SheetTitle>
          <SheetDescription className="sr-only">
            Explore the sections of Christian's personal site.
          </SheetDescription>
          <SheetClose asChild>
            <Link
              href="/"
              aria-label="Christian Valdez home"
              className={styles.homeLink}
              onNavigate={() => {
                if (pathname === "/")
                  window.scrollTo({ top: 0, behavior: "instant" });
              }}
            >
              <NavbarLogo />
              <span>
                Christian Valdez<span aria-hidden="true">.</span>
              </span>
            </Link>
          </SheetClose>
          <nav aria-label="Mobile" className={styles.drawerNav}>
            <div>
              {navlinks.map(({ href, label }) => (
                <SheetClose asChild key={href}>
                  <Link
                    href={"/#" + href}
                    onNavigate={(event) => scrollToSection(event, href, 300)}
                    className={styles.sectionLink}
                    aria-current={
                      currentSection === href ? "location" : undefined
                    }
                  >
                    <span>{label}</span>
                  </Link>
                </SheetClose>
              ))}
            </div>
            <div className={styles.shortcuts}>
              <p>Outside of work</p>
              {hobbies.map(({ href, title, imageSrc }) => (
                <SheetClose asChild key={href}>
                  <Link
                    href={href}
                    prefetch={false}
                    aria-current={pathname === href ? "page" : undefined}
                  >
                    <Image
                      src={imageSrc}
                      alt=""
                      fill
                      loading="eager"
                      sizes="(max-width: 400px) 35vw, 138px"
                    />
                    <span>{title}</span>
                  </Link>
                </SheetClose>
              ))}
            </div>
          </nav>
        </SheetContent>
      </Sheet>
      <div className="mx-auto hidden items-center gap-4 md:flex">
        <Link
          href="/"
          className="hover-scale-effect"
          aria-label="Christian Valdez home"
        >
          <NavbarLogo />
        </Link>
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
