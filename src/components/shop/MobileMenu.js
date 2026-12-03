"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Icon from "@/components/ui/Icon";
import { NAV_LINKS } from "./nav-links";

const rowClass =
  "flex items-center justify-between px-gutter-md py-gutter-sm font-label text-label-lg text-on-surface hover:bg-surface-container";

// Hamburger drawer for small screens. Products expands to first-level categories,
// each of which expands to its second-level categories.
// `account` is the server-rendered login/account block for the drawer footer.
export default function MobileMenu({ categories, account }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // biome-ignore lint/correctness/useExhaustiveDependencies: pathname is the trigger, not a value used inside
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-outline-variant text-on-surface hover:border-secondary hover:text-secondary"
      >
        <Icon name="menu" className="text-title-lg" />
      </button>

      {open && (
        <div className="lg:hidden fixed inset-0 z-50">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="absolute inset-0 bg-on-surface/40"
          />
          <nav
            aria-label="Mobile menu"
            className="absolute inset-y-0 left-0 w-[min(22rem,85vw)] bg-surface shadow-lg flex flex-col"
          >
            <div className="flex items-center justify-between px-gutter-md py-gutter-md bg-primary text-on-primary">
              <span className="font-headline text-headline-md">Menu</span>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
              >
                <Icon name="close" className="text-title-lg" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-gutter-sm">
              <Link href="/" className={rowClass}>
                Home
              </Link>
              <details className="group">
                <summary className={`${rowClass} cursor-pointer list-none`}>
                  Products
                  <Icon
                    name="expand_more"
                    className="text-title-md group-open:rotate-180 transition-transform"
                  />
                </summary>
                <div className="bg-surface-container-low">
                  <Link
                    href="/products"
                    className={`${rowClass} pl-gutter-xl text-secondary`}
                  >
                    All Products
                  </Link>
                  {categories.map((c) => (
                    <details key={c.id} className="group/sub">
                      <summary
                        className={`${rowClass} pl-gutter-xl cursor-pointer list-none font-body text-body-md`}
                      >
                        {c.name}
                        {c.children.length > 0 && (
                          <Icon
                            name="expand_more"
                            className="text-title-md group-open/sub:rotate-180 transition-transform"
                          />
                        )}
                      </summary>
                      <Link
                        href={c.href}
                        className={`${rowClass} pl-12 font-body text-body-sm text-secondary`}
                      >
                        View all {c.name}
                      </Link>
                      {c.children.map((s) => (
                        <Link
                          key={s.id}
                          href={s.href}
                          className={`${rowClass} pl-12 font-body text-body-sm`}
                        >
                          {s.name}
                        </Link>
                      ))}
                    </details>
                  ))}
                </div>
              </details>
              {NAV_LINKS.map((l) => (
                <Link key={l.href} href={l.href} className={rowClass}>
                  {l.label}
                </Link>
              ))}
            </div>
            <div className="border-t border-outline-variant p-gutter-md">
              {account}
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
