import { Suspense } from "react";
import Catalog, { CatalogSkeleton } from "@/components/shop/catalog/Catalog";
import { parseCatalogParams } from "@/lib/catalog-params";
import { getStoreCategories } from "@/lib/storefront";

export const metadata = { title: "Search", robots: { index: false } };

export default function SearchPage({ searchParams }) {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <SearchResults searchParams={searchParams} />
    </Suspense>
  );
}

async function SearchResults({ searchParams }) {
  const [sp, categories] = await Promise.all([
    searchParams,
    getStoreCategories(),
  ]);
  const opts = parseCatalogParams(sp);
  return (
    <Catalog
      opts={opts}
      basePath="/search"
      title={opts.q ? `Results for “${opts.q}”` : "Search"}
      intro={
        opts.q
          ? "Matching product names, model numbers, brands and categories."
          : "Type a product name or model number in the search box above."
      }
      crumbs={[{ label: "Search" }]}
      categories={categories}
    />
  );
}
