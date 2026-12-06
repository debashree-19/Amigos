"use client";

import { useEffect, useState } from "react";

// The sticky, floating glass navbar. It takes no space itself (the page
// starts under it; Header adds a spacer, and the home hero slides beneath).
// At the very top it is a light see-through pill; once you scroll it firms up
// with a shadow. The frosted layer is a separate element because a blur on the
// pill itself would trap the mobile menu's fixed-position drawer.
export default function HeaderShell({ children }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="sticky top-0 z-40 h-0">
      <div className="max-w-7xl mx-auto px-3 sm:px-page-margin pt-3">
        <header
          data-scrolled={scrolled}
          className="group/header relative isolate rounded-full"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 rounded-full border border-white/70 bg-white/55 backdrop-blur-md backdrop-saturate-150 transition-all duration-300 group-data-[scrolled=true]/header:border-outline-variant/60 group-data-[scrolled=true]/header:bg-white/85 group-data-[scrolled=true]/header:backdrop-blur-xl group-data-[scrolled=true]/header:shadow-[0_12px_40px_-12px_rgba(0,55,64,0.35)]"
          />
          <div className="relative flex items-center justify-between gap-gutter-md px-3 sm:px-5 py-2 transition-[padding] duration-300 group-data-[scrolled=true]/header:py-1.5">
            {children}
          </div>
        </header>
      </div>
    </div>
  );
}
