import { notFound } from "next/navigation";
import { Suspense } from "react";
import Catalog, { CatalogSkeleton } from "@/components/shop/catalog/Catalog";
import { parseCatalogParams } from "@/lib/catalog-params";
import { getStoreCategories } from "@/lib/storefront";

async function findCategory(params) {
  const { slug } = await params;
  const path = slug.map((s) => decodeURIComponent(s).toLowerCase()).join("/");
  const categories = await getStoreCategories();
  return {
    category: categories.find((c) => c.path === path) ?? null,
    categories,
  };
}

export async function generateMetadata({ params }) {
  const { category } = await findCategory(params);
  return category
    ? {
        title: category.name,
        description:
          category.description ||
          `Buy ${category.name} online with a GST invoice.`,
      }
    : {};
}

export default function CategoryPage({ params, searchParams }) {
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <CategoryListing params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function CategoryListing({ params, searchParams }) {
  const [{ category, categories }, sp] = await Promise.all([
    findCategory(params),
    searchParams,
  ]);
  if (!category) notFound();

  const byId = new Map(categories.map((c) => [c.id, c]));
  const crumbs = [
    { label: "All Products", href: "/products" },
    ...category.ancestors.map((id) => {
      const c = byId.get(id);
      return { label: c.name, href: `/category/${c.path}` };
    }),
    { label: category.name },
  ];
  return (
    <Catalog
      opts={parseCatalogParams(sp, { categoryId: category.id })}
      basePath={`/category/${category.path}`}
      title={category.name}
      intro={category.description}
      crumbs={crumbs}
      category={category}
      categories={categories}
    />
  );
}
