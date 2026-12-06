import mongoose from "mongoose";
import { cacheLife, cacheTag } from "next/cache";
import {
  BANNERS_TAG,
  BRANDS_TAG,
  CATEGORIES_TAG,
  PRODUCTS_TAG,
} from "@/lib/catalog";
import { connectDB, isDbConfigured } from "@/lib/db";
import { sanitizeDescription } from "@/lib/sanitize-description";
import Brand from "@/models/Brand";
import Category from "@/models/Category";
import HomeBanner from "@/models/HomeBanner";
import Product from "@/models/Product";

// Storefront reads. Everything here is cached and expired by the admin's
// updateTag calls, so pages stay fast and change as soon as the admin saves.

export const PER_PAGE = 24;

const oid = (id) => new mongoose.Types.ObjectId(id);
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Categories shown in the store: switched on, with every category above them on.
export async function getStoreCategories() {
  "use cache";
  cacheLife("max");
  cacheTag(CATEGORIES_TAG);
  if (!isDbConfigured()) return [];
  await connectDB();

  const all = await Category.find()
    .sort({ sortOrder: 1, name: 1 })
    .select(
      "name path level parent ancestors isActive image description specFields",
    )
    .lean();
  const active = new Set(
    all.filter((c) => c.isActive).map((c) => String(c._id)),
  );
  return all
    .filter(
      (c) =>
        active.has(String(c._id)) &&
        c.ancestors.every((a) => active.has(String(a))),
    )
    .map((c) => ({
      id: String(c._id),
      name: c.name,
      path: c.path,
      level: c.level,
      parent: c.parent ? String(c.parent) : null,
      ancestors: c.ancestors.map(String),
      image: c.image?.url ?? null,
      description: c.description ?? "",
      specFields: (c.specFields ?? []).map((f) => ({
        key: f.key,
        label: f.label,
        unit: f.unit ?? "",
        type: f.type,
        filterable: Boolean(f.filterable),
      })),
    }));
}

// Brands switched on in the admin.
export async function getStoreBrands() {
  "use cache";
  cacheLife("max");
  cacheTag(BRANDS_TAG);
  if (!isDbConfigured()) return [];
  await connectDB();
  const brands = await Brand.find({ isActive: { $ne: false } })
    .sort({ name: 1 })
    .select("name slug logo")
    .lean();
  return brands.map((b) => ({
    id: String(b._id),
    name: b.name,
    slug: b.slug,
    logo: b.logo?.url ?? null,
  }));
}

// The rule for a product being on sale: switched on, at least one priced model,
// its brand on and every category in its trail on.
export async function visibleMatch() {
  const [categories, brands] = await Promise.all([
    getStoreCategories(),
    getStoreBrands(),
  ]);
  const shownCats = categories.map((c) => oid(c.id));
  return {
    isEnabled: true,
    isPurchasable: true,
    brand: { $in: brands.map((b) => oid(b.id)) },
    // The product's own category must be shown; categories above it are then shown too.
    category: { $in: shownCats },
  };
}

// Spec fields a listing can filter on: those of the category and the ones above it.
export function filterableSpecs(category, categories) {
  if (!category) return [];
  const byId = new Map(categories.map((c) => [c.id, c]));
  const fields = new Map();
  for (const id of [...category.ancestors, category.id]) {
    for (const f of byId.get(id)?.specFields ?? []) {
      fields.delete(f.key);
      if (f.filterable) fields.set(f.key, f);
    }
  }
  return [...fields.values()];
}

const SORT_STAGES = {
  featured: { salesCount: -1, title: 1, _id: 1 },
  relevance: { score: -1, salesCount: -1, title: 1, _id: 1 },
  "price-asc": { minPrice: 1, title: 1, _id: 1 },
  "price-desc": { minPrice: -1, title: 1, _id: 1 },
  newest: { createdAt: -1, _id: 1 },
};

// One page of products plus the counts the filters show. `opts` is plain data
// (see parseCatalogParams) so the result can be cached per filter combination.
export async function listProducts(opts) {
  "use cache";
  cacheLife("max");
  cacheTag(PRODUCTS_TAG, CATEGORIES_TAG, BRANDS_TAG);
  const empty = { items: [], total: 0, brands: [], children: [], price: null };
  if (!isDbConfigured()) return { ...empty, specs: {} };
  await connectDB();

  const [visible, brands, categories] = await Promise.all([
    visibleMatch(),
    getStoreBrands(),
    getStoreCategories(),
  ]);
  const base = { ...visible };
  if (opts.categoryId) base.categoryTrail = oid(opts.categoryId);
  if (opts.bestSeller) base.isBestSeller = true;

  let score = null;
  if (opts.q) {
    const rx = new RegExp(escapeRegex(opts.q), "i");
    const brandIds = brands
      .filter((b) => rx.test(b.name))
      .map((b) => oid(b.id));
    const catIds = categories
      .filter((c) => rx.test(c.name))
      .map((c) => oid(c.id));
    base.$or = [
      { title: rx },
      { "variants.sku": rx },
      { shortDescription: rx },
      { brand: { $in: brandIds } },
      { categoryTrail: { $in: catIds } },
    ];
    // Model-number matches first, then name, then the rest.
    const has = (field) => ({
      $cond: [{ $regexMatch: { input: field, regex: rx } }, 1, 0],
    });
    score = {
      $add: [
        {
          $multiply: [
            3,
            {
              $cond: [
                {
                  $gt: [
                    {
                      $size: {
                        $filter: {
                          input: "$variants",
                          cond: {
                            $regexMatch: { input: "$$this.sku", regex: rx },
                          },
                        },
                      },
                    },
                    0,
                  ],
                },
                1,
                0,
              ],
            },
          ],
        },
        { $multiply: [2, has("$title")] },
      ],
    };
  }

  // Each filter, so a filter's own counts can ignore it (picking a brand
  // still shows how many products the other brands have).
  const filters = {};
  const brandIds = brands
    .filter((b) => opts.brands.includes(b.slug))
    .map((b) => oid(b.id));
  if (brandIds.length) filters.brand = { brand: { $in: brandIds } };
  if (opts.min != null || opts.max != null) {
    filters.price = {
      minPrice: {
        ...(opts.min != null ? { $gte: opts.min } : {}),
        ...(opts.max != null ? { $lte: opts.max } : {}),
      },
    };
  }
  if (opts.inStock) filters.stock = { inStock: true };
  const category = categories.find((c) => c.id === opts.categoryId);
  const specFields = filterableSpecs(category, categories);
  for (const f of specFields) {
    const values = opts.specs[f.key] ?? [];
    if (!values.length) continue;
    const typed =
      f.type === "number"
        ? values.map(Number).filter((n) => Number.isFinite(n))
        : values;
    filters[`spec:${f.key}`] = { [`specs.${f.key}`]: { $in: typed } };
  }
  const except = (skip) => ({
    $and: [
      {},
      ...Object.entries(filters)
        .filter(([k]) => k !== skip)
        .map(([, v]) => v),
    ],
  });

  const sort =
    SORT_STAGES[opts.sort === "relevance" && !score ? "featured" : opts.sort] ??
    SORT_STAGES.featured;
  const facet = {
    items: [
      { $match: except() },
      ...(score ? [{ $addFields: { score } }] : []),
      { $sort: sort },
      { $skip: (opts.page - 1) * PER_PAGE },
      { $limit: PER_PAGE },
      {
        $project: {
          title: 1,
          slug: 1,
          brand: 1,
          shortDescription: 1,
          minPrice: 1,
          maxPrice: 1,
          inStock: 1,
          top: { $arrayElemAt: ["$categoryTrail", 0] },
          image: { $first: "$images" },
          models: {
            $filter: {
              input: "$variants",
              cond: {
                $and: ["$$this.isEnabled", { $gt: ["$$this.price", 0] }],
              },
            },
          },
        },
      },
    ],
    total: [{ $match: except() }, { $count: "n" }],
    brands: [
      { $match: except("brand") },
      { $group: { _id: "$brand", n: { $sum: 1 } } },
    ],
    children: [
      { $match: except() },
      { $unwind: "$categoryTrail" },
      { $group: { _id: "$categoryTrail", n: { $sum: 1 } } },
    ],
    price: [
      { $match: except("price") },
      {
        $group: {
          _id: null,
          min: { $min: "$minPrice" },
          max: { $max: "$minPrice" },
        },
      },
    ],
  };
  for (const f of specFields) {
    facet[`spec_${f.key}`] = [
      { $match: except(`spec:${f.key}`) },
      { $match: { [`specs.${f.key}`]: { $exists: true, $nin: [null, ""] } } },
      { $group: { _id: `$specs.${f.key}`, n: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ];
  }

  const [r] = await Product.aggregate([{ $match: base }, { $facet: facet }]);
  const brandById = new Map(brands.map((b) => [b.id, b]));
  return {
    items: r.items.map((p) => ({
      id: String(p._id),
      title: p.title,
      slug: p.slug,
      brand: brandById.get(String(p.brand))?.name ?? "",
      shortDescription: p.shortDescription ?? "",
      minPrice: p.minPrice,
      maxPrice: p.maxPrice,
      inStock: p.inStock,
      image: p.image?.url ?? null,
      imageAlt: p.image?.alt || p.title,
      modelCount: p.models.length,
      topCategory: {
        id: String(p.top),
        name: categories.find((c) => c.id === String(p.top))?.name ?? "",
      },
      firstSku: p.models[0]?.sku ?? "",
    })),
    total: r.total[0]?.n ?? 0,
    brands: r.brands
      .map((b) => ({ ...brandById.get(String(b._id)), n: b.n }))
      .filter((b) => b.slug)
      .sort((a, b) => a.name.localeCompare(b.name)),
    children: r.children.map((c) => ({ id: String(c._id), n: c.n })),
    price: r.price[0] ? { min: r.price[0].min, max: r.price[0].max } : null,
    specs: Object.fromEntries(
      specFields.map((f) => [
        f.key,
        r[`spec_${f.key}`].map((v) => ({ value: String(v._id), n: v.n })),
      ]),
    ),
  };
}

// One product for its page, or null if it isn't on sale. Only models that are
// switched on and priced are returned.
export async function getStoreProduct(slug) {
  "use cache";
  cacheLife("max");
  cacheTag(PRODUCTS_TAG, CATEGORIES_TAG, BRANDS_TAG);
  if (!isDbConfigured()) return null;
  await connectDB();

  const [visible, brands, categories] = await Promise.all([
    visibleMatch(),
    getStoreBrands(),
    getStoreCategories(),
  ]);
  const p = await Product.findOne({ slug: String(slug), ...visible }).lean();
  return p ? shapeProduct(p, brands, categories) : null;
}

// Products for the Compare page, in the order asked, leaving out any not on sale.
export async function getStoreProductsByIds(ids) {
  "use cache";
  cacheLife("max");
  cacheTag(PRODUCTS_TAG, CATEGORIES_TAG, BRANDS_TAG);
  const valid = ids.filter((id) => mongoose.isValidObjectId(id));
  if (!isDbConfigured() || !valid.length) return [];
  await connectDB();

  const [visible, brands, categories] = await Promise.all([
    visibleMatch(),
    getStoreBrands(),
    getStoreCategories(),
  ]);
  const found = await Product.find({
    _id: { $in: valid.map(oid) },
    ...visible,
  }).lean();
  const byId = new Map(found.map((p) => [String(p._id), p]));
  return valid
    .filter((id) => byId.has(id))
    .map((id) => shapeProduct(byId.get(id), brands, categories));
}

function shapeProduct(p, brands, categories) {
  const category = categories.find((c) => c.id === String(p.category));
  // Spec fields from the category and the ones above it (lower ones win).
  const byId = new Map(categories.map((c) => [c.id, c]));
  const fields = new Map();
  for (const id of [...category.ancestors, category.id]) {
    for (const f of byId.get(id)?.specFields ?? []) {
      fields.delete(f.key);
      fields.set(f.key, f);
    }
  }
  const specValues =
    p.specs instanceof Map ? Object.fromEntries(p.specs) : (p.specs ?? {});
  const specs = [...fields.values()]
    .filter((f) => specValues[f.key] != null && specValues[f.key] !== "")
    .map((f) => ({
      key: f.key,
      label: f.label,
      value: `${specValues[f.key]}${f.unit ? ` ${f.unit}` : ""}`,
    }));
  const brand = brands.find((b) => b.id === String(p.brand));

  return {
    id: String(p._id),
    title: p.title,
    slug: p.slug,
    brand: brand?.name ?? "",
    brandSlug: brand?.slug ?? "",
    categoryId: category.id,
    topCategory: {
      id: category.ancestors[0] ?? category.id,
      name: byId.get(category.ancestors[0] ?? category.id).name,
    },
    trail: [...category.ancestors, category.id].map((id) => {
      const c = byId.get(id);
      return { name: c.name, href: `/category/${c.path}` };
    }),
    shortDescription: p.shortDescription ?? "",
    description: sanitizeDescription(p.description ?? ""),
    images: (p.images ?? []).map((i) => ({
      url: i.url,
      alt: i.alt || p.title,
    })),
    specs,
    extraSpecs: (p.extraSpecs ?? []).map((s) => ({
      label: s.label,
      value: s.value,
    })),
    models: p.variants
      .filter((v) => v.isEnabled && v.price > 0)
      .map((v) => ({
        id: String(v._id),
        sku: v.sku,
        price: v.price,
        mrp: v.mrp > v.price ? v.mrp : null,
        stock: v.stock ?? 0,
        gstRate: v.gstRate ?? 18,
      })),
    specSheet: shapeSheet(p.specSheet),
    minPrice: p.minPrice,
    inStock: p.inStock,
    isObsolete: p.isObsolete,
    seo: { title: p.seo?.title ?? "", description: p.seo?.description ?? "" },
  };
}

// A series' spec sheet as plain data, or null when it has nothing to show.
function shapeSheet(sheet) {
  if (!sheet?.models?.length && !sheet?.groups?.length) return null;
  return {
    models: (sheet.models ?? []).map((m) => ({
      name: m.name,
      description: m.description ?? "",
    })),
    groups: (sheet.groups ?? []).map((g) => ({
      title: g.title ?? "",
      rows: g.rows.map((r) => ({
        label: r.label ?? "",
        values: [...r.values],
        key: Boolean(r.key),
      })),
    })),
    datasheetUrl: sheet.datasheetUrl ?? "",
  };
}

// First-level categories with how many products are on sale in each and a
// picture: the category's own image, else a photo of one of its products.
export async function getHomeCategories() {
  "use cache";
  cacheLife("max");
  cacheTag(PRODUCTS_TAG, CATEGORIES_TAG, BRANDS_TAG);
  if (!isDbConfigured()) return [];
  await connectDB();

  const [visible, categories] = await Promise.all([
    visibleMatch(),
    getStoreCategories(),
  ]);
  const top = { $arrayElemAt: ["$categoryTrail", 0] };
  const [r] = await Product.aggregate([
    { $match: visible },
    {
      $facet: {
        counts: [{ $group: { _id: top, n: { $sum: 1 } } }],
        photos: [
          { $match: { "images.0": { $exists: true } } },
          { $sort: { salesCount: -1, createdAt: 1 } },
          {
            $group: {
              _id: top,
              url: { $first: { $arrayElemAt: ["$images.url", 0] } },
            },
          },
        ],
      },
    },
  ]);
  const count = new Map(r.counts.map((c) => [String(c._id), c.n]));
  const photo = new Map(r.photos.map((c) => [String(c._id), c.url]));
  return categories
    .filter((c) => c.level === 1 && count.get(c.id))
    .map((c) => ({
      id: c.id,
      name: c.name,
      href: `/category/${c.path}`,
      count: count.get(c.id),
      image: c.image ?? photo.get(c.id) ?? null,
    }));
}

// Switched-on hero slides for the home page, in the admin's order.
export async function getHomeBanners() {
  "use cache";
  cacheLife("max");
  cacheTag(BANNERS_TAG);
  if (!isDbConfigured()) return [];
  await connectDB();
  const rows = await HomeBanner.find({ isActive: true })
    .sort({ sortOrder: 1, createdAt: 1 })
    .lean();
  return rows.map((b) => ({
    id: String(b._id),
    image: b.image.url,
    alt: b.image.alt || b.heading || "",
    mobileImage: b.mobileImage?.url ?? null,
    heading: b.heading,
    highlight: b.highlight ?? "",
    text: b.text,
    buttonLabel: b.buttonLabel,
    link: b.link,
  }));
}
