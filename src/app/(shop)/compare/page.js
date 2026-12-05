import Link from "next/link";
import { Suspense } from "react";
import CompareTable from "@/components/shop/compare/CompareTable";
import { formatInr } from "@/lib/format";
import { getStoreProductsByIds } from "@/lib/storefront";

export const metadata = { title: "Compare Products", robots: { index: false } };

export default function ComparePage({ searchParams }) {
  return (
    <>
      <section className="bg-primary text-on-primary border-b-4 border-secondary">
        <div className="max-w-7xl mx-auto px-page-margin py-gutter-lg flex flex-col gap-gutter-xs">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-gutter-xs font-label text-label-sm text-primary-container"
          >
            <Link href="/" className="hover:text-tertiary">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-tertiary">Compare</span>
          </nav>
          <h1 className="font-display text-display-lg-mobile lg:text-headline-lg">
            Compare Products
          </h1>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-page-margin py-section">
        <Suspense
          fallback={
            <div className="h-96 rounded-md bg-surface-container animate-pulse" />
          }
        >
          <Comparison searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}

const MAX = 4;
const join = (list) => list.filter(Boolean).join(", ") || "—";

async function Comparison({ searchParams }) {
  const raw = (await searchParams).ids;
  const ids = [
    ...new Set(
      String(Array.isArray(raw) ? raw[0] : (raw ?? ""))
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ].slice(0, MAX);
  const products = await getStoreProductsByIds(ids);
  const missing = ids.filter((id) => !products.some((p) => p.id === id));

  if (products.length === 0) {
    return (
      <div className="rounded-md border border-outline-variant bg-surface p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
        <p className="font-title text-title-lg text-on-surface">
          Nothing to compare yet
        </p>
        <p className="font-body text-body-md text-on-surface-variant max-w-md">
          Tick “Compare” on up to {MAX} products from the same category, then
          press “Compare now”.
        </p>
        <Link
          href="/products"
          className="mt-gutter-sm px-gutter-lg py-gutter-sm rounded bg-secondary text-on-secondary font-label text-label-lg"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  const price = (p) => {
    const prices = p.models.map((m) => m.price);
    const lo = Math.min(...prices);
    const hi = Math.max(...prices);
    return lo === hi ? formatInr(lo) : `${formatInr(lo)} – ${formatInr(hi)}`;
  };
  const fixed = [
    { label: "Brand", values: products.map((p) => p.brand) },
    { label: "Category", values: products.map((p) => p.trail.at(-1).name) },
    { label: "Price (incl. GST)", values: products.map(price) },
    {
      label: "Models",
      values: products.map((p) => join(p.models.map((m) => m.sku))),
    },
    {
      label: "Availability",
      values: products.map((p) => (p.inStock ? "In stock" : "Out of stock")),
    },
  ];
  // One row per spec any of the products has; "—" where a product lacks it.
  const specRows = new Map();
  for (const p of products) {
    for (const s of [...p.specs, ...p.extraSpecs]) {
      if (!specRows.has(s.label)) specRows.set(s.label, []);
    }
  }
  for (const [label, values] of specRows) {
    for (const p of products) {
      const s = [...p.specs, ...p.extraSpecs].find((x) => x.label === label);
      values.push(s?.value ?? "—");
    }
  }

  return (
    <div className="flex flex-col gap-gutter-md">
      {products.length === 1 && (
        <p className="font-body text-body-md text-on-surface-variant">
          Add another product from {products[0].topCategory.name} to compare it
          side by side.
        </p>
      )}
      <CompareTable
        columns={products.map((p) => ({
          id: p.id,
          slug: p.slug,
          title: p.title,
          image: p.images[0]?.url ?? null,
        }))}
        rows={[
          ...fixed,
          ...[...specRows].map(([label, values]) => ({ label, values })),
        ]}
        missing={missing}
      />
      {specRows.size === 0 && (
        <p className="font-body text-body-sm text-on-surface-variant">
          Specification rows appear here once spec values are filled in for
          these products.
        </p>
      )}
    </div>
  );
}
