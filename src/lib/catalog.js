import { cacheLife, cacheTag } from "next/cache";
import { connectDB, isDbConfigured } from "@/lib/db";
import Brand from "@/models/Brand";
import Category from "@/models/Category";

export const CATEGORIES_TAG = "categories";
export const BRANDS_TAG = "brands";
// Product listings and pages are cached under this tag (Phase 4); admin product changes expire it.
export const PRODUCTS_TAG = "products";
// Blog and Learning Center pages (Phase 6) are cached under this tag.
export const ARTICLES_TAG = "articles";
// About, Contact and Chamber pages (Phase 6) are cached under this tag.
export const PAGES_TAG = "pages";
// Home page hero slides (Admin › Home Banners).
export const BANNERS_TAG = "banners";

// First- and second-level categories for the navbar Products dropdown and the
// Shop by Categories mega-menu. Cached until an admin change calls updateTag(CATEGORIES_TAG).
export async function getNavCategories() {
  "use cache";
  cacheLife("max");
  cacheTag(CATEGORIES_TAG);

  if (!isDbConfigured()) {
    console.warn("MONGODB_URI not set: navigation menus will be empty.");
    return [];
  }
  await connectDB();

  const rows = await Category.find({ level: { $lte: 2 }, isActive: true })
    .sort({ sortOrder: 1, name: 1 })
    .select("name path level parent")
    .lean();

  const top = rows
    .filter((c) => c.level === 1)
    .map((c) => ({
      id: String(c._id),
      name: c.name,
      href: `/category/${c.path}`,
      children: [],
    }));
  const byId = new Map(top.map((c) => [c.id, c]));
  for (const c of rows) {
    if (c.level !== 2) continue;
    // A second-level category whose parent is disabled is not in byId, so it is hidden too.
    const parent = byId.get(String(c.parent));
    parent?.children.push({
      id: String(c._id),
      name: c.name,
      href: `/category/${c.path}`,
    });
  }
  return top;
}

// Names of the brands switched on in the admin, for "Distributor of …" text.
export async function getActiveBrandNames() {
  "use cache";
  cacheLife("max");
  cacheTag(BRANDS_TAG);

  if (!isDbConfigured()) return [];
  await connectDB();
  const brands = await Brand.find({ isActive: true })
    .sort({ name: 1 })
    .select("name")
    .lean();
  return brands.map((b) => b.name);
}
