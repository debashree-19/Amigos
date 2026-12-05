import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import CompareButton from "@/components/shop/compare/CompareButton";
import ProductCard from "@/components/shop/ProductCard";
import BuyBox from "@/components/shop/product/BuyBox";
import {
  ModelChoiceProvider,
  SelectModelButton,
} from "@/components/shop/product/ModelChoice";
import ProductGallery from "@/components/shop/product/ProductGallery";
import ProductTabs from "@/components/shop/product/ProductTabs";
import Icon from "@/components/ui/Icon";
import { formatInr } from "@/lib/format";
import { cellFor, mergedCells, normModel, sheetRows } from "@/lib/spec-sheet";
import { getStoreProduct, listProducts } from "@/lib/storefront";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = await getStoreProduct(slug);
  if (!p) return {};
  return {
    title: p.seo.title || p.title,
    description:
      p.seo.description ||
      p.shortDescription ||
      `${p.title} from ${formatInr(p.minPrice)}, with a GST invoice.`,
  };
}

export default function ProductPage({ params }) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <Product params={params} />
    </Suspense>
  );
}

const cell = "px-gutter-lg py-gutter-md";

async function Product({ params }) {
  const { slug } = await params;
  const p = await getStoreProduct(slug);
  if (!p) notFound();

  const related = await listProducts({
    categoryId: p.categoryId,
    q: "",
    brands: [],
    min: null,
    max: null,
    inStock: false,
    specs: {},
    sort: "featured",
    page: 1,
  });
  const more = related.items.filter((x) => x.id !== p.id).slice(0, 4);
  const specRows = [...p.specs, ...p.extraSpecs];
  const sheet = p.specSheet;
  const sheetModels = sheet?.models ?? [];
  const perModel = sheetModels.length > 1;
  const keyRows = sheetRows(sheet).filter((r) => r.key);
  const sheetIndex = (sku) =>
    sheetModels.findIndex((m) => normModel(m.name) === normModel(sku));
  // The Models table: every model in the spec sheet (with our price when we
  // sell it), then any model we sell that the sheet doesn't list.
  const modelRows = [
    ...sheetModels.map((m, i) => ({
      name: m.name,
      description: m.description,
      index: i,
      model: p.models.find((v) => normModel(v.sku) === normModel(m.name)),
    })),
    ...p.models
      .filter((v) => sheetIndex(v.sku) < 0)
      .map((v) => ({ name: v.sku, description: "", index: -1, model: v })),
  ];
  const keyColumns = perModel ? keyRows : [];
  const hasDescriptions = modelRows.some((r) => r.description);
  // Per model on sale: its description and key specs, for the buy box.
  const highlights = Object.fromEntries(
    p.models.map((v) => {
      const i = sheetIndex(v.sku);
      return [
        v.sku,
        {
          description: i >= 0 ? sheetModels[i].description : "",
          specs: keyRows
            .filter((r) => i >= 0 || r.values.length === 1)
            .map((r) => ({ label: r.label, value: cellFor(r, Math.max(i, 0)) }))
            .filter((s) => s.label && s.value),
        },
      ];
    }),
  );
  const firstInStock = p.models.find((m) => m.stock > 0) ?? p.models[0];

  const tabs = [
    p.description && {
      id: "description",
      label: "Description",
      content: (
        <div
          className="rich-text bg-surface rounded-md border border-outline-variant p-gutter-lg"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: sanitized by sanitizeDescription
          dangerouslySetInnerHTML={{ __html: p.description }}
        />
      ),
    },
    sheet?.groups.length > 0 && {
      id: "specs",
      label: "Technical Specifications",
      content: <SpecSheetTable sheet={sheet} />,
    },
    !sheet?.groups.length &&
      specRows.length > 0 && {
        id: "specs",
        label: "Technical Specifications",
        content: (
          <div className="bg-surface rounded-md border border-outline-variant overflow-hidden">
            <table className="w-full text-left border-collapse">
              <tbody className="divide-y divide-outline-variant font-body text-body-md">
                {specRows.map((s, i) => (
                  <tr
                    key={`${s.label}-${i}`}
                    className={i % 2 ? "" : "bg-surface-container-low"}
                  >
                    <th
                      scope="row"
                      className={`${cell} font-label text-label-lg text-primary w-1/3`}
                    >
                      {s.label}
                    </th>
                    <td className={`${cell} text-on-surface`}>{s.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ),
      },
    {
      id: "models",
      label: modelRows.length === 1 ? "Model" : `Models (${modelRows.length})`,
      content: (
        <div className="bg-surface rounded-md border border-outline-variant overflow-x-auto">
          <table className="w-full text-left border-collapse font-body text-body-md">
            <thead className="bg-surface-container-low font-label text-label-lg text-primary">
              <tr>
                <th className={cell}>Model</th>
                {hasDescriptions && <th className={cell}>Description</th>}
                {keyColumns.map((r) => (
                  <th key={r.label} className={cell}>
                    {r.label}
                  </th>
                ))}
                <th className={`${cell} whitespace-nowrap`}>
                  Price (incl. GST)
                </th>
                <th className={cell}>Availability</th>
                <th className={cell}>
                  <span className="sr-only">Action</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {modelRows.map((r) => (
                <tr key={r.name}>
                  <td
                    className={`${cell} font-mono text-mono-md whitespace-nowrap`}
                  >
                    {r.name}
                  </td>
                  {hasDescriptions && (
                    <td className={`${cell} min-w-48`}>{r.description}</td>
                  )}
                  {keyColumns.map((k) => (
                    <td key={k.label} className={cell}>
                      {r.index >= 0 ? cellFor(k, r.index) : "—"}
                    </td>
                  ))}
                  <td className={`${cell} tabular-nums whitespace-nowrap`}>
                    {r.model ? formatInr(r.model.price) : "On request"}
                  </td>
                  <td className={`${cell} whitespace-nowrap`}>
                    {!r.model
                      ? "—"
                      : r.model.stock > 0
                        ? "In stock"
                        : "Out of stock"}
                  </td>
                  <td className={`${cell} text-right`}>
                    {r.model ? (
                      p.models.length > 1 && (
                        <SelectModelButton sku={r.model.sku} />
                      )
                    ) : (
                      <Link
                        href={`/contact?product=${encodeURIComponent(p.slug)}&model=${encodeURIComponent(r.name)}`}
                        className="font-label text-label-sm text-secondary underline whitespace-nowrap"
                      >
                        Get a quote
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ),
    },
  ].filter(Boolean);

  return (
    <>
      <div className="bg-surface-container-low border-b border-outline-variant">
        <nav
          aria-label="Breadcrumb"
          className="max-w-7xl mx-auto px-page-margin py-gutter-sm flex flex-wrap items-center gap-gutter-xs font-label text-label-sm text-on-surface-variant"
        >
          <Link href="/" className="hover:text-secondary">
            Home
          </Link>
          {p.trail.map((c) => (
            <span key={c.href} className="flex items-center gap-gutter-xs">
              <span aria-hidden="true">/</span>
              <Link href={c.href} className="hover:text-secondary">
                {c.name}
              </Link>
            </span>
          ))}
          <span aria-hidden="true">/</span>
          <span className="text-primary">{p.title}</span>
        </nav>
      </div>

      <ModelChoiceProvider key={p.id} initialSku={firstInStock.sku}>
        <section className="max-w-7xl mx-auto px-page-margin py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <div className="lg:col-span-6">
            <ProductGallery key={p.id} images={p.images} title={p.title} />
          </div>
          <div className="lg:col-span-6 flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <Link
                  href={`/products?brand=${p.brandSlug}`}
                  className="font-mono text-mono-md text-primary hover:text-secondary"
                >
                  {p.brand}
                </Link>
                {p.isObsolete && (
                  <span className="inline-flex items-center px-gutter-sm py-0.5 rounded-full bg-surface-container-high text-on-surface-variant font-label text-label-sm">
                    Discontinued by the maker · limited stock
                  </span>
                )}
              </div>
              <h1 className="font-display text-display-lg-mobile lg:text-headline-lg text-on-surface text-balance">
                {p.title}
              </h1>
              {p.shortDescription && (
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  {p.shortDescription}
                </p>
              )}
            </div>

            {p.specs.length > 0 && (
              <dl className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm">
                {p.specs.slice(0, 4).map((s) => (
                  <div
                    key={s.key}
                    className="rounded bg-surface-container-low border border-outline-variant p-gutter-sm flex flex-col gap-gutter-xs"
                  >
                    <dt className="font-label text-label-sm text-outline">
                      {s.label}
                    </dt>
                    <dd className="font-title text-title-md text-primary tabular-nums">
                      {s.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            <BuyBox
              models={p.models}
              highlights={highlights}
              productId={p.id}
              productTitle={p.title}
              productSlug={p.slug}
            />
            <CompareButton
              className="-mt-gutter-sm"
              item={{
                id: p.id,
                slug: p.slug,
                title: p.title,
                image: p.images[0]?.url ?? null,
                categoryId: p.topCategory.id,
                categoryName: p.topCategory.name,
              }}
            />
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm font-body text-body-sm text-on-surface-variant">
              <li className="flex items-center gap-gutter-xs">
                <span className="material-symbols-outlined text-title-md text-secondary">
                  receipt_long
                </span>
                GST tax invoice with every order
              </li>
              <li className="flex items-center gap-gutter-xs">
                <span className="material-symbols-outlined text-title-md text-secondary">
                  verified
                </span>
                Genuine {p.brand} product
              </li>
            </ul>
          </div>
        </section>

        <section className="bg-surface-container-low border-y border-outline-variant py-section">
          <div className="max-w-7xl mx-auto px-page-margin">
            <ProductTabs tabs={tabs} />
          </div>
        </section>
      </ModelChoiceProvider>

      {more.length > 0 && (
        <section className="max-w-7xl mx-auto px-page-margin py-section flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-end justify-between gap-gutter-md">
            <h2 className="font-headline text-headline-lg text-primary">
              More in {p.trail.at(-1).name}
            </h2>
            <Link
              href={p.trail.at(-1).href}
              className="font-label text-label-lg text-secondary hover:underline"
            >
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            {more.map((x) => (
              <ProductCard key={x.id} product={x} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

// The full specifications: one column per model (equal neighbouring values
// merged), grouped, with the label column fixed while the table scrolls.
function SpecSheetTable({ sheet }) {
  const n = Math.max(1, sheet.models.length);
  const perModel = sheet.models.length > 1;
  const label = `${cell} font-label text-label-lg text-primary text-left align-top sticky left-0 bg-surface min-w-40 max-w-64`;
  return (
    <div className="flex flex-col gap-gutter-md">
      {sheet.datasheetUrl && (
        <a
          href={sheet.datasheetUrl}
          target="_blank"
          rel="noopener"
          className="self-start inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90"
        >
          <Icon name="picture_as_pdf" />
          Download Datasheet (PDF)
        </a>
      )}
      <div className="bg-surface rounded-md border border-outline-variant overflow-x-auto">
        <table className="w-full border-collapse font-body text-body-md">
          {perModel && (
            <thead className="bg-surface-container-low font-label text-label-lg text-primary">
              <tr>
                <th
                  className={`${cell} text-left sticky left-0 bg-surface-container-low`}
                >
                  Specification
                </th>
                {sheet.models.map((m) => (
                  <th
                    key={m.name}
                    className={`${cell} text-left font-mono whitespace-nowrap`}
                  >
                    {m.name}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          {sheet.groups.map((g, gi) => (
            <tbody
              // biome-ignore lint/suspicious/noArrayIndexKey: groups have no id and keep their order
              key={gi}
              className="divide-y divide-outline-variant border-t border-outline-variant"
            >
              {g.title && (
                <tr className="bg-primary-container">
                  <th
                    colSpan={n + 1}
                    className={`${cell} text-left font-title text-title-md text-on-primary-container`}
                  >
                    {g.title}
                  </th>
                </tr>
              )}
              {g.rows.map((r, ri) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: labels can repeat within a group
                <tr key={ri}>
                  <th scope="row" className={label}>
                    {r.label}
                  </th>
                  {mergedCells(r, n).map((c, ci) => (
                    <td
                      // biome-ignore lint/suspicious/noArrayIndexKey: cells are positional
                      key={ci}
                      colSpan={c.span}
                      className={`${cell} text-on-surface align-top ${c.span > 1 && perModel ? "text-center" : ""}`}
                    >
                      {c.value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div
      aria-busy="true"
      className="animate-pulse max-w-7xl mx-auto px-page-margin py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl"
    >
      <div className="lg:col-span-6 h-96 rounded-lg bg-surface-container" />
      <div className="lg:col-span-6 flex flex-col gap-gutter-md">
        <div className="h-6 w-32 rounded bg-surface-container" />
        <div className="h-10 w-3/4 rounded bg-surface-container" />
        <div className="h-48 rounded-md bg-surface-container" />
      </div>
    </div>
  );
}
