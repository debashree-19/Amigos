import Link from "next/link";
import { notFound } from "next/navigation";
import Pagination from "@/components/admin/Pagination";
import Icon from "@/components/ui/Icon";
import { hrefWith, SORT_OPTIONS, toSearchParams } from "@/lib/catalog-params";
import { formatInr } from "@/lib/format";
import { filterableSpecs, listProducts, PER_PAGE } from "@/lib/storefront";
import ProductCard from "../ProductCard";
import FilterPanel from "./FilterPanel";
import SortSelect from "./SortSelect";

const box =
  "flex flex-col gap-gutter-sm pb-gutter-md border-b border-outline-variant last:border-0 last:pb-0";
const heading = "font-headline text-headline-md text-primary";
const check = "w-4 h-4 accent-secondary";
const row =
  "flex items-center justify-between gap-gutter-sm py-gutter-xs cursor-pointer hover:text-secondary";

// A product listing with filters: All Products, a category, or search results.
// `category` is from getStoreCategories(), or null.
export default async function Catalog({
  opts,
  basePath,
  title,
  intro,
  crumbs,
  category = null,
  categories,
}) {
  const data = await listProducts(opts);
  const params = toSearchParams(opts);
  const specFields = filterableSpecs(category, categories);
  const pageCount = Math.max(1, Math.ceil(data.total / PER_PAGE));
  if (opts.page > pageCount) notFound();

  // Child categories (the next level down) that have products matching the filters.
  const countOf = new Map(data.children.map((c) => [c.id, c.n]));
  const children = categories.filter(
    (c) =>
      c.parent === (category?.id ?? null) &&
      c.level === (category ? category.level + 1 : 1) &&
      countOf.get(c.id),
  );
  const childHref = (c) => hrefWith(`/category/${c.path}`, params);

  // Chips for the filters in use, each linking to the page without it.
  const without = (key, value) => {
    const p = new URLSearchParams(params);
    if (value == null) p.delete(key);
    else p.delete(key, value);
    return hrefWith(basePath, p);
  };
  const chips = [
    ...opts.brands.map((slug) => ({
      label: data.brands.find((b) => b.slug === slug)?.name ?? slug,
      href: without("brand", slug),
    })),
    ...(opts.min != null
      ? [{ label: `From ${formatInr(opts.min)}`, href: without("min") }]
      : []),
    ...(opts.max != null
      ? [{ label: `Up to ${formatInr(opts.max)}`, href: without("max") }]
      : []),
    ...(opts.inStock ? [{ label: "In stock", href: without("stock") }] : []),
    ...Object.entries(opts.specs).flatMap(([k, vs]) => {
      const f = specFields.find((s) => s.key === k);
      return f
        ? vs.map((v) => ({
            label: `${f.label}: ${v}${f.unit ? ` ${f.unit}` : ""}`,
            href: without(`spec_${k}`, v),
          }))
        : [];
    }),
  ];
  const clearAll = hrefWith(
    basePath,
    new URLSearchParams(opts.q ? { q: opts.q } : {}),
  );
  const priceStep = 100;

  return (
    <>
      <section className="bg-primary text-on-primary border-b-4 border-secondary">
        <div className="max-w-7xl mx-auto px-page-margin py-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-gutter-xs font-label text-label-sm text-primary-container"
            >
              <Link href="/" className="hover:text-tertiary">
                Home
              </Link>
              {crumbs.map((c) => (
                <span key={c.label} className="flex items-center gap-gutter-xs">
                  <span aria-hidden="true">/</span>
                  {c.href ? (
                    <Link href={c.href} className="hover:text-tertiary">
                      {c.label}
                    </Link>
                  ) : (
                    <span className="text-tertiary">{c.label}</span>
                  )}
                </span>
              ))}
            </nav>
            <h1 className="font-display text-display-lg-mobile lg:text-headline-lg text-on-primary">
              {title}
            </h1>
            {intro && (
              <p className="font-body text-body-md text-primary-container max-w-3xl">
                {intro}
              </p>
            )}
          </div>
          {children.length > 0 && (
            <ul className="flex flex-wrap items-center gap-gutter-sm">
              {children.map((c) => (
                <li key={c.id}>
                  <Link
                    href={childHref(c)}
                    className="inline-block px-gutter-md py-gutter-xs rounded-full bg-surface text-on-surface font-label text-label-sm hover:bg-secondary-container transition-colors"
                  >
                    {c.name} ({countOf.get(c.id)})
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-page-margin py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div className="lg:col-span-3">
          <FilterPanel action={basePath} activeCount={chips.length}>
            <div key={params.toString()} className="contents">
              {opts.q && <input type="hidden" name="q" value={opts.q} />}

              {children.length > 0 && (
                <div className={box}>
                  <h2 className={heading}>
                    {category ? "Narrow Down" : "Shop by Category"}
                  </h2>
                  <ul className="flex flex-col gap-gutter-xs font-body text-body-md">
                    {children.map((c) => (
                      <li key={c.id}>
                        <Link href={childHref(c)} className={row}>
                          <span>{c.name}</span>
                          <span className="font-label text-label-sm text-outline tabular-nums">
                            {countOf.get(c.id)}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {data.brands.length > 0 && (
                <fieldset className={box}>
                  <legend className={`${heading} mb-gutter-sm`}>Brand</legend>
                  <ul className="flex flex-col gap-gutter-xs font-body text-body-md">
                    {data.brands.map((b) => (
                      <li key={b.slug}>
                        <label className={row}>
                          <span className="flex items-center gap-gutter-sm">
                            <input
                              type="checkbox"
                              name="brand"
                              value={b.slug}
                              defaultChecked={opts.brands.includes(b.slug)}
                              className={check}
                            />
                            {b.name}
                          </span>
                          <span className="font-label text-label-sm text-outline tabular-nums">
                            {b.n}
                          </span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </fieldset>
              )}

              <fieldset className={box}>
                <legend className={`${heading} mb-gutter-sm`}>
                  Filter By Price
                </legend>
                <div className="grid grid-cols-2 gap-gutter-sm">
                  <label className="flex flex-col gap-1 font-body text-body-sm text-on-surface-variant">
                    Min ₹
                    <input
                      type="number"
                      name="min"
                      min={0}
                      step={priceStep}
                      inputMode="numeric"
                      defaultValue={opts.min != null ? opts.min / 100 : ""}
                      placeholder={
                        data.price
                          ? String(Math.floor(data.price.min / 100))
                          : ""
                      }
                      className="w-full rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-xs font-body text-body-md text-on-surface outline-none focus:border-secondary"
                    />
                  </label>
                  <label className="flex flex-col gap-1 font-body text-body-sm text-on-surface-variant">
                    Max ₹
                    <input
                      type="number"
                      name="max"
                      min={0}
                      step={priceStep}
                      inputMode="numeric"
                      defaultValue={opts.max != null ? opts.max / 100 : ""}
                      placeholder={
                        data.price
                          ? String(Math.ceil(data.price.max / 100))
                          : ""
                      }
                      className="w-full rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-xs font-body text-body-md text-on-surface outline-none focus:border-secondary"
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  className="self-start font-label text-label-lg text-secondary hover:underline"
                >
                  Apply price
                </button>
              </fieldset>

              <fieldset className={box}>
                <legend className={`${heading} mb-gutter-sm`}>
                  Availability
                </legend>
                <label className={`${row} font-body text-body-md`}>
                  <span className="flex items-center gap-gutter-sm">
                    <input
                      type="checkbox"
                      name="stock"
                      value="1"
                      defaultChecked={opts.inStock}
                      className={check}
                    />
                    In stock only
                  </span>
                </label>
              </fieldset>

              {specFields.map((f) =>
                data.specs[f.key]?.length ? (
                  <fieldset key={f.key} className={box}>
                    <legend className={`${heading} mb-gutter-sm`}>
                      {f.label}
                    </legend>
                    <ul className="flex flex-col gap-gutter-xs font-body text-body-md">
                      {data.specs[f.key].map((v) => (
                        <li key={v.value}>
                          <label className={row}>
                            <span className="flex items-center gap-gutter-sm">
                              <input
                                type="checkbox"
                                name={`spec_${f.key}`}
                                value={v.value}
                                defaultChecked={(
                                  opts.specs[f.key] ?? []
                                ).includes(v.value)}
                                className={check}
                              />
                              {v.value}
                              {f.unit ? ` ${f.unit}` : ""}
                            </span>
                            <span className="font-label text-label-sm text-outline tabular-nums">
                              {v.n}
                            </span>
                          </label>
                        </li>
                      ))}
                    </ul>
                  </fieldset>
                ) : null,
              )}

              {chips.length > 0 && (
                <Link
                  href={clearAll}
                  className="w-full text-center px-gutter-md py-gutter-sm rounded border border-primary text-primary font-label text-label-lg hover:bg-primary hover:text-on-primary transition-colors"
                >
                  Reset All Filters
                </Link>
              )}
            </div>
          </FilterPanel>
        </div>

        <div className="lg:col-span-9 flex flex-col gap-gutter-lg">
          <div className="bg-surface-container-low border border-outline-variant rounded-md px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md">
            <p className="font-body text-body-md text-on-surface-variant">
              There {data.total === 1 ? "is" : "are"}{" "}
              <strong className="text-secondary tabular-nums">
                {data.total}
              </strong>{" "}
              {data.total === 1 ? "Product" : "Products"}
            </p>
            <SortSelect
              value={opts.sort}
              options={SORT_OPTIONS.filter((o) => !o.searchOnly || opts.q)}
            />
          </div>

          {chips.length > 0 && (
            <ul className="flex flex-wrap items-center gap-gutter-sm">
              {chips.map((c) => (
                <li key={c.href}>
                  <Link
                    href={c.href}
                    aria-label={`Remove filter ${c.label}`}
                    className="inline-flex items-center gap-1 pl-gutter-sm pr-gutter-xs py-1 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-sm hover:opacity-80"
                  >
                    {c.label}
                    <Icon name="close" className="text-body-md" />
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href={clearAll}
                  className="font-label text-label-sm text-primary hover:text-secondary underline"
                >
                  Clear all
                </Link>
              </li>
            </ul>
          )}

          {data.items.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-gutter-md items-stretch">
              {data.items.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="rounded-md border border-outline-variant bg-surface p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
              <Icon
                name="search_off"
                className="text-display-lg text-outline"
              />
              <p className="font-title text-title-lg text-on-surface">
                No products match
              </p>
              <p className="font-body text-body-md text-on-surface-variant">
                Try removing a filter
                {opts.q ? " or searching for something else" : ""}.
              </p>
              {chips.length > 0 && (
                <Link
                  href={clearAll}
                  className="mt-gutter-sm px-gutter-lg py-gutter-sm rounded bg-secondary text-on-secondary font-label text-label-lg"
                >
                  Reset All Filters
                </Link>
              )}
            </div>
          )}

          {pageCount > 1 && (
            <div className="rounded-md border border-outline-variant bg-surface">
              <Pagination
                basePath={basePath}
                params={params}
                page={Math.min(opts.page, pageCount)}
                pageCount={pageCount}
                total={data.total}
                perPage={PER_PAGE}
              />
            </div>
          )}
        </div>
      </section>
    </>
  );
}

// Shown while a listing loads.
export function CatalogSkeleton() {
  return (
    <div aria-busy="true" className="animate-pulse">
      <div className="bg-primary h-40" />
      <div className="max-w-7xl mx-auto px-page-margin py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        <div className="hidden lg:block lg:col-span-3 h-96 rounded-md bg-surface-container" />
        <div className="lg:col-span-9 grid grid-cols-2 xl:grid-cols-4 gap-gutter-md">
          {Array.from({ length: 8 }, (_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: static placeholders
            <div key={i} className="h-72 rounded bg-surface-container" />
          ))}
        </div>
      </div>
    </div>
  );
}
