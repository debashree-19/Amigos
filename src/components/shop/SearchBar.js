"use client";

import Form from "next/form";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { formatInr } from "@/lib/format";
import { imageUrl } from "@/lib/image-url";

const MIN_CHARS = 2;

// Header search. As you type, matching products and categories drop down
// underneath; ↑/↓ move through them, Enter opens one (or searches), Esc closes.
export default function SearchBar({ autoFocus = false }) {
  const router = useRouter();
  const listId = useId();
  const rootRef = useRef(null);
  const inputRef = useRef(null);
  const [q, setQ] = useState("");
  const [data, setData] = useState(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  // Focus on mount when the search is opened from the navbar button.
  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  const term = q.trim();
  useEffect(() => {
    if (term.length < MIN_CHARS) {
      setData(null);
      return;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/search/suggest?q=${encodeURIComponent(term)}`,
          { signal: ctrl.signal },
        );
        if (res.ok) {
          setData({ term, ...(await res.json()) });
          setActive(-1);
        }
      } catch {
        // Aborted by newer typing, or offline: keep what is shown.
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [term]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e) =>
      rootRef.current?.contains(e.target) || setOpen(false);
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  const options = data
    ? [
        ...data.categories.map((c) => ({ ...c, kind: "category" })),
        ...data.products.map((p) => ({ ...p, kind: "product", name: p.title })),
      ]
    : [];
  const showList = open && term.length >= MIN_CHARS && data !== null;

  function go(href) {
    setOpen(false);
    setActive(-1);
    router.push(href);
  }

  function onKeyDown(e) {
    if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
    } else if (e.key === "ArrowDown" && options.length) {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % options.length);
    } else if (e.key === "ArrowUp" && options.length) {
      e.preventDefault();
      setActive((i) => (i <= 0 ? options.length - 1 : i - 1));
    } else if (e.key === "Enter" && showList && active >= 0) {
      e.preventDefault();
      go(options[active].href);
    }
  }

  const optionId = (i) => `${listId}-${i}`;
  const categories = options.filter((o) => o.kind === "category");
  const products = options.filter((o) => o.kind === "product");

  return (
    <div ref={rootRef} className="relative w-full">
      <Form
        action="/search"
        role="search"
        onSubmit={() => setOpen(false)}
        className="flex items-center w-full rounded-md bg-surface-container-low border border-outline-variant px-gutter-md py-gutter-xs focus-within:border-secondary focus-within:bg-surface transition-colors"
      >
        <input
          ref={inputRef}
          name="q"
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-label="Search products"
          aria-autocomplete="list"
          aria-expanded={showList}
          aria-controls={listId}
          aria-activedescendant={active >= 0 ? optionId(active) : undefined}
          autoComplete="off"
          placeholder="Search oscilloscopes, model numbers, multimeters..."
          className="w-full bg-transparent border-none outline-none font-body text-body-md text-on-surface placeholder:text-outline p-0 py-1"
        />
        <button
          type="submit"
          aria-label="Search"
          className="inline-flex items-center justify-center text-secondary hover:text-primary p-gutter-xs transition-colors"
        >
          <Icon name="search" className="text-title-lg" />
        </button>
      </Form>

      {showList && (
        <div className="absolute left-0 right-0 top-full mt-1 z-50 rounded-md bg-surface border border-secondary shadow-lg overflow-hidden">
          <div
            id={listId}
            role="listbox"
            aria-label="Search suggestions"
            className="max-h-[70vh] overflow-y-auto py-gutter-xs"
          >
            {options.length === 0 && (
              <div className="px-gutter-md py-gutter-sm font-body text-body-md text-on-surface-variant">
                No products match “{data.term}”.
              </div>
            )}
            {categories.length > 0 && (
              <div
                role="presentation"
                className="px-gutter-md pt-gutter-xs pb-1 font-label text-label-sm text-outline uppercase"
              >
                Categories
              </div>
            )}
            {categories.map((c) => {
              const i = options.indexOf(c);
              return (
                <div
                  key={c.href}
                  id={optionId(i)}
                  role="option"
                  tabIndex={-1}
                  aria-selected={i === active}
                  onClick={() => go(c.href)}
                  onKeyDown={(e) => e.key === "Enter" && go(c.href)}
                  onPointerEnter={() => setActive(i)}
                  className={`flex items-center gap-gutter-sm px-gutter-md py-gutter-xs cursor-pointer font-body text-body-md ${i === active ? "bg-secondary-container" : ""}`}
                >
                  <Icon
                    name="category"
                    className="text-title-md text-secondary"
                  />
                  {c.name}
                </div>
              );
            })}
            {products.length > 0 && (
              <div
                role="presentation"
                className="px-gutter-md pt-gutter-sm pb-1 font-label text-label-sm text-outline uppercase"
              >
                Products
              </div>
            )}
            {products.map((p) => {
              const i = options.indexOf(p);
              return (
                <div
                  key={p.href}
                  id={optionId(i)}
                  role="option"
                  tabIndex={-1}
                  aria-selected={i === active}
                  onClick={() => go(p.href)}
                  onKeyDown={(e) => e.key === "Enter" && go(p.href)}
                  onPointerEnter={() => setActive(i)}
                  className={`flex items-center gap-gutter-sm px-gutter-md py-gutter-xs cursor-pointer ${i === active ? "bg-secondary-container" : ""}`}
                >
                  <span className="w-12 h-12 shrink-0 rounded-sm bg-surface-container-low flex items-center justify-center overflow-hidden">
                    {p.image ? (
                      // biome-ignore lint/performance/noImgElement: Cloudinary-resized thumbnail
                      <img
                        src={imageUrl(p.image, 80)}
                        alt=""
                        className="max-w-full max-h-full object-contain"
                      />
                    ) : (
                      <Icon
                        name="image"
                        className="text-title-lg text-outline"
                      />
                    )}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-body text-body-md text-on-surface truncate">
                      {p.title}
                    </span>
                    <span className="block font-mono text-label-sm text-on-surface-variant truncate">
                      {p.brand}
                      {p.sku
                        ? ` · ${p.sku}`
                        : p.models > 1
                          ? ` · ${p.models} models`
                          : ""}
                    </span>
                  </span>
                  <span className="font-title text-title-md text-secondary tabular-nums whitespace-nowrap">
                    {p.maxPrice > p.minPrice ? "From " : ""}
                    {formatInr(p.minPrice)}
                  </span>
                </div>
              );
            })}
          </div>
          {data.total > 0 && (
            <button
              type="button"
              onClick={() => go(`/search?q=${encodeURIComponent(data.term)}`)}
              className="w-full flex items-center justify-between px-gutter-md py-gutter-sm border-t border-outline-variant font-label text-label-lg text-secondary hover:bg-surface-container-low"
            >
              See all {data.total} results for “{data.term}”
              <Icon name="arrow_forward" className="text-title-md" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
