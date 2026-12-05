import { NextResponse } from "next/server";
import { getStoreCategories, listProducts } from "@/lib/storefront";

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Suggestions for the header search box: up to 6 products (same matching and
// order as the Search page) and up to 3 categories whose name matches.
export async function GET(request) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim().slice(0, 100);
  if (q.length < 2) return NextResponse.json({ products: [], categories: [] });

  const [result, categories] = await Promise.all([
    listProducts({
      categoryId: null,
      q,
      brands: [],
      min: null,
      max: null,
      inStock: false,
      specs: {},
      sort: "relevance",
      page: 1,
    }),
    getStoreCategories(),
  ]);
  const rx = new RegExp(escapeRegex(q), "i");
  return NextResponse.json({
    products: result.items.slice(0, 6).map((p) => ({
      title: p.title,
      href: `/products/${p.slug}`,
      image: p.image,
      brand: p.brand,
      sku: p.modelCount === 1 ? p.firstSku : "",
      models: p.modelCount,
      minPrice: p.minPrice,
      maxPrice: p.maxPrice,
    })),
    total: result.total,
    categories: categories
      .filter((c) => rx.test(c.name))
      .sort((a, b) => a.level - b.level)
      .slice(0, 3)
      .map((c) => ({ name: c.name, href: `/category/${c.path}` })),
  });
}
