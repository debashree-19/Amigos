"use client";

import { Children, useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";

// Scrolls the row by one item; wraps around at either end.
function step(el, dir) {
  const item = el.firstElementChild;
  const width = item ? item.getBoundingClientRect().width : el.clientWidth;
  const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
  const atStart = el.scrollLeft <= 4;
  if (dir > 0 && atEnd) el.scrollTo({ left: 0, behavior: "smooth" });
  else if (dir < 0 && atStart)
    el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
  else el.scrollBy({ left: dir * width, behavior: "smooth" });
}

// A sideways row that scrolls (snap, swipe or arrows) and moves on by one
// item every 5 seconds, back to the start after the last. Stops while
// hovered, focused or touched, in a hidden tab and for reduced motion.
// `itemClass` sets each item's width, e.g. "w-1/2 md:w-1/4".
export default function Carousel({ label, itemClass, children }) {
  const track = useRef(null);
  const [held, setHeld] = useState(false);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const update = () =>
      setEdges({
        start: el.scrollLeft <= 4,
        end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4,
      });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    if (held) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      const el = track.current;
      if (document.hidden || !el || el.scrollWidth <= el.clientWidth + 4)
        return;
      step(el, 1);
    }, 5000);
    return () => clearInterval(timer);
  }, [held]);

  const scrollable = !(edges.start && edges.end);

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className="relative"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setHeld(false);
      }}
      onTouchStart={() => setHeld(true)}
    >
      <ul
        ref={track}
        className="no-scrollbar flex overflow-x-auto snap-x snap-mandatory scroll-smooth -mx-gutter-sm"
      >
        {Children.map(children, (child) => (
          <li className={`shrink-0 snap-start px-gutter-sm ${itemClass}`}>
            {child}
          </li>
        ))}
      </ul>
      {scrollable &&
        [
          ["Previous", "chevron_left", -1, "-left-3 lg:-left-6"],
          ["Next", "chevron_right", 1, "-right-3 lg:-right-6"],
        ].map(([name, icon, dir, pos]) => (
          <button
            key={icon}
            type="button"
            onClick={() => track.current && step(track.current, dir)}
            aria-label={`${name} in ${label}`}
            className={`hidden sm:flex absolute top-[38%] -translate-y-1/2 ${pos} w-11 h-11 rounded-full border items-center justify-center shadow-lg transition-colors border-outline-variant bg-surface text-primary hover:bg-primary hover:text-on-primary hover:border-primary`}
          >
            <Icon name={icon} size={24} />
          </button>
        ))}
    </section>
  );
}
