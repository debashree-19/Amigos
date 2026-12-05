import { Suspense } from "react";
import Catalog, { CatalogSkeleton } from "@/components/shop/catalog/Catalog";
import { parseCatalogParams } from "@/lib/catalog-params";
import { getStoreCategories } from "@/lib/storefront";

export const metadata = {
  title: "All Products",
  description:
    "Oscilloscopes, signal generators, power supplies, multimeters and more from RIGOL, HIOKI and OWON.",
};

export default function ProductsPage({ searchParams }) {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <AllProducts searchParams={searchParams} />
    </Suspense>
  );
}

async function AllProducts({ searchParams }) {
  const [sp, categories] = await Promise.all([
    searchParams,
    getStoreCategories(),
  ]);
  return (
    <Catalog
      opts={parseCatalogParams(sp)}
      basePath="/products"
      title="All Products"
      intro="Test & measurement instruments with a GST invoice on every order."
      crumbs={[{ label: "All Products" }]}
      categories={categories}
    />
  );
}
