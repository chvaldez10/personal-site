"use client";

import { useEffect } from "react";

export default function SectionHashCleanup() {
  useEffect(() => {
    // Ignore query changes such as saving a workout in the current section.
    // A new deep link may still be waiting for the browser to scroll to it.
    const sectionKey = () => location.pathname + location.hash;
    let scrolledSection = window.scrollY > 0 ? sectionKey() : null;

    function onScroll() {
      if (window.scrollY > 0) {
        scrolledSection = sectionKey();
        return;
      }

      const { hash, pathname, search } = location;
      if (
        scrolledSection === sectionKey() &&
        hash &&
        document.getElementById(hash.slice(1))
      ) {
        window.history.replaceState(
          window.history.state,
          "",
          pathname + search,
        );
      }
      scrolledSection = null;
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return null;
}
