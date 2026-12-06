"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import Icon from "@/components/ui/Icon";
import { NAV_LINKS } from "./nav-links";

// An orange underline slides in under the hovered or current page.
const linkClass = (active) =>
  `relative whitespace-nowrap py-1 font-label text-label-lg transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:rounded-full after:bg-secondary after:transition-transform after:duration-300 hover:text-secondary hover:after:scale-x-100 ${
    active
      ? "text-secondary after:scale-x-100"
      : "text-on-surface after:scale-x-0"
  }`;

// The current path is request data, so it is read inside <Suspense>; the
// fallback is the same navbar with nothing highlighted.
function CurrentNav({ categories }) {
  return <Links categories={categories} pathname={usePathname()} />;
}

// Desktop navbar: Home · Products ▾ · About Us · Contact Us · Chamber.
export default function MainNav({ categories }) {
  return (
    <Suspense fallback={<Links categories={categories} pathname="" />}>
      <CurrentNav categories={categories} />
    </Suspense>
  );
}

function Links({ categories, pathname }) {
  const inProducts =
    pathname.startsWith("/products") || pathname.startsWith("/category");

  return (
    <div className="flex items-center gap-gutter-lg xl:gap-gutter-xl">
      <Link href="/" className={linkClass(pathname === "/")}>
        Home
      </Link>

      {/* Opens on hover or keyboard focus. */}
      <div className="relative group">
        <Link
          href="/products"
          className={`inline-flex items-center gap-1 ${linkClass(inProducts)}`}
        >
          Products
          <Icon name="expand_more" className="text-title-md" />
        </Link>
        <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 transition-opacity absolute left-0 top-full pt-gutter-xs z-40">
          <ul className="w-72 rounded-md bg-surface border border-secondary p-gutter-sm shadow-lg max-h-[70vh] overflow-y-auto">
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={c.href}
                  className="block px-gutter-sm py-gutter-xs rounded-sm font-body text-body-md text-on-surface hover:bg-secondary-container hover:text-on-secondary-container"
                >
                  {c.name}
                </Link>
              </li>
            ))}
            <li className="mt-gutter-xs pt-gutter-xs border-t border-outline-variant">
              <Link
                href="/products"
                className="flex items-center justify-between px-gutter-sm py-gutter-xs rounded-sm font-label text-label-lg text-secondary hover:bg-secondary-container"
              >
                All Products
                <Icon name="arrow_forward" className="text-title-md" />
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {NAV_LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={linkClass(pathname.startsWith(l.href))}
        >
          {l.label}
        </Link>
      ))}
    </div>
  );
}
