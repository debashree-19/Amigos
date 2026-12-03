"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import Icon from "@/components/ui/Icon";
import { ADMIN_NAV } from "./nav";

const itemClass = (active) =>
  `flex items-center gap-gutter-sm w-full px-gutter-md py-gutter-sm rounded font-title text-title-md transition-colors ${
    active
      ? "bg-on-primary/15 text-on-primary"
      : "text-on-primary/85 hover:bg-on-primary/10 hover:text-on-primary"
  }`;

function Sidebar({ pathname, logoutForm }) {
  return (
    <nav aria-label="Admin" className="flex flex-col gap-gutter-xs p-gutter-md">
      {ADMIN_NAV.map((item) => {
        if (!item.children) {
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={itemClass(active)}
            >
              <Icon name={item.icon} className="text-title-lg" />
              {item.label}
            </Link>
          );
        }
        const groupActive = pathname.startsWith(item.base);
        return (
          <details key={item.base} open={groupActive} className="group">
            <summary
              className={`${itemClass(groupActive)} cursor-pointer list-none`}
            >
              <Icon name={item.icon} className="text-title-lg" />
              <span className="flex-1">{item.label}</span>
              <Icon
                name="expand_more"
                className="text-title-lg group-open:rotate-180 transition-transform"
              />
            </summary>
            <ul className="mt-gutter-xs ml-gutter-xl flex flex-col gap-1">
              {item.children.map((c) => {
                const active = pathname === c.href;
                return (
                  <li key={c.href}>
                    <Link
                      href={c.href}
                      className={`flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs rounded-sm font-body text-body-md ${
                        active
                          ? "text-tertiary"
                          : "text-on-primary/75 hover:text-on-primary"
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      {c.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </details>
        );
      })}
      {logoutForm}
    </nav>
  );
}

// The current path is request data, so the parts that read it render inside
// <Suspense> (the fallback is the same sidebar with nothing highlighted).
function CurrentSidebar({ logoutForm }) {
  return <Sidebar pathname={usePathname()} logoutForm={logoutForm} />;
}

function NavSidebar({ logoutForm }) {
  return (
    <Suspense fallback={<Sidebar pathname="" logoutForm={logoutForm} />}>
      <CurrentSidebar logoutForm={logoutForm} />
    </Suspense>
  );
}

function CloseOnNavigate({ onNavigate }) {
  const pathname = usePathname();
  // biome-ignore lint/correctness/useExhaustiveDependencies: pathname is the trigger
  useEffect(() => onNavigate(), [pathname]);
  return null;
}

// Sidebar + top bar. `profile` and `logoutForm` are server-rendered.
export default function AdminShell({ profile, logoutForm, children }) {
  const [drawer, setDrawer] = useState(false);

  const brand = (
    <Link
      href="/admin"
      className="flex items-center gap-gutter-sm m-gutter-md mb-0 p-gutter-md rounded-md bg-surface"
    >
      <span className="w-9 h-9 rounded bg-secondary flex items-center justify-center shrink-0">
        <Icon
          name="electric_bolt"
          className="text-on-secondary text-title-lg"
        />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-headline text-headline-md text-primary">
          Amigos
        </span>
        <span className="font-label text-label-sm text-secondary uppercase tracking-wider">
          Store Admin
        </span>
      </span>
    </Link>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[17rem_1fr]">
      <Suspense>
        <CloseOnNavigate onNavigate={() => setDrawer(false)} />
      </Suspense>
      <aside className="hidden lg:flex lg:flex-col bg-primary sticky top-0 h-screen overflow-y-auto">
        {brand}
        <NavSidebar logoutForm={logoutForm} />
      </aside>

      {drawer && (
        <div className="lg:hidden fixed inset-0 z-50">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setDrawer(false)}
            className="absolute inset-0 bg-on-surface/40"
          />
          <aside className="absolute inset-y-0 left-0 w-72 bg-primary overflow-y-auto">
            {brand}
            <NavSidebar logoutForm={logoutForm} />
          </aside>
        </div>
      )}

      <div className="flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-primary-container/60 backdrop-blur border-b border-outline-variant">
          <div className="flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-sm">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setDrawer(true)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-outline-variant bg-surface"
            >
              <Icon name="menu" className="text-title-lg" />
            </button>
            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1 font-label text-label-lg text-primary hover:text-secondary"
            >
              <Icon name="open_in_new" className="text-title-md" />
              View store
            </Link>
            <div className="ml-auto">{profile}</div>
          </div>
        </header>
        <main className="flex-1 p-gutter-lg lg:p-gutter-xl">{children}</main>
      </div>
    </div>
  );
}
