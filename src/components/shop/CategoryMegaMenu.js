"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";

// "Shop by Categories": first-level categories on the left, the hovered one's
// second-level categories on the right.
export default function CategoryMegaMenu({ categories }) {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState(categories[0]?.id);
  const rootRef = useRef(null);
  const pathname = usePathname();

  // Close on navigation.
  // biome-ignore lint/correctness/useExhaustiveDependencies: pathname is the trigger, not a value used inside
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e) =>
      rootRef.current?.contains(e.target) || setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const active = categories.find((c) => c.id === activeId) ?? categories[0];

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="category-mega-menu"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90 transition-opacity shadow-sm"
      >
        <Icon name="menu" className="text-title-md" />
        SHOP BY CATEGORIES
        <Icon
          name={open ? "expand_less" : "expand_more"}
          className="text-title-md"
        />
      </button>

      {open && (
        <div
          id="category-mega-menu"
          className="absolute left-0 mt-gutter-xs w-[min(52rem,calc(100vw-3rem))] rounded-md bg-surface border border-secondary shadow-lg z-40 grid grid-cols-[16rem_1fr] overflow-hidden"
        >
          {categories.length === 0 ? (
            <p className="col-span-2 p-gutter-md font-body text-body-md text-on-surface-variant">
              Categories will appear here once the catalog is loaded.
            </p>
          ) : (
            <>
              <ul className="bg-surface-container-low border-r border-outline-variant py-gutter-sm max-h-[70vh] overflow-y-auto">
                {categories.map((c) => (
                  <li key={c.id}>
                    <Link
                      href={c.href}
                      onMouseEnter={() => setActiveId(c.id)}
                      onFocus={() => setActiveId(c.id)}
                      className={`flex items-center justify-between px-gutter-md py-gutter-sm font-body text-body-md transition-colors ${
                        c.id === active?.id
                          ? "bg-secondary-container text-on-secondary-container"
                          : "text-on-surface hover:bg-surface-container"
                      }`}
                    >
                      {c.name}
                      {c.children.length > 0 && (
                        <Icon name="chevron_right" className="text-title-md" />
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="p-gutter-lg max-h-[70vh] overflow-y-auto">
                {active && (
                  <>
                    <Link
                      href={active.href}
                      className="font-headline text-headline-md text-primary hover:text-secondary"
                    >
                      {active.name}
                    </Link>
                    <ul className="mt-gutter-md grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                      {active.children.map((s) => (
                        <li key={s.id}>
                          <Link
                            href={s.href}
                            className="block px-gutter-sm py-gutter-xs rounded-sm font-body text-body-md text-on-surface hover:bg-secondary-container hover:text-on-secondary-container"
                          >
                            {s.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={active.href}
                      className="mt-gutter-md inline-flex items-center gap-gutter-xs font-label text-label-lg text-secondary hover:text-primary"
                    >
                      View all {active.name}
                      <Icon name="arrow_forward" className="text-title-md" />
                    </Link>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
