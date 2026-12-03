// Imports brands, the 3-level category tree, products and their models (SKUs)
// from the Amigos catalogue Excel into MongoDB.
//
//   npm run import:catalog -- [path/to/file.xlsx] [--dry-run]
//
// Safe to re-run: it only ADDS what is missing (matched by category path,
// product slug and SKU). It never overwrites anything, so prices, stock,
// images and edits made in the admin panel are kept.
// Every new product is imported disabled; the admin enables it once it has a price.

import { readFileSync } from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import * as XLSX from "xlsx";
import { connectDB } from "../src/lib/db.js";
import Brand from "../src/models/Brand.js";
import Category from "../src/models/Category.js";
import Product from "../src/models/Product.js";

const DEFAULT_FILE = "../Amigos_Product_Categories_OWON_HIOKI_RIGOL.xlsx";
const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const file = path.resolve(
  args.find((a) => !a.startsWith("--")) ?? DEFAULT_FILE,
);

function slugify(text) {
  return String(text)
    .replace(/[¼-¾⅐-⅞]/g, (m) => ` ${m}`) // "3¾" -> "3 ¾", so it slugs to "3-3-4"
    .normalize("NFKD") // "¾" -> "3⁄4", "é" -> "e" + accent
    .replace(/⁄/g, "-") // fraction slash
    .replace(/[̀-ͯ]/g, "") // accents
    .replace(/&/g, " and ")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const clean = (v) => (v == null ? "" : String(v).trim());

function readSheet(wb, name) {
  const ws = wb.Sheets[name];
  if (!ws) throw new Error(`Sheet "${name}" not found in ${file}`);
  return XLSX.utils.sheet_to_json(ws, { defval: null });
}

// ---------- 1. Read and shape the Excel data (no database yet) ----------

const wb = XLSX.read(readFileSync(file));
const treeRows = readSheet(wb, "Category Tree").filter(
  (r) => clean(r.Category) && clean(r.Category) !== "TOTAL",
);
const productRows = readSheet(wb, "Products").filter((r) =>
  clean(r["Product / Series"]),
);
const skuRows = readSheet(wb, "SKU List").filter((r) =>
  clean(r["Model / SKU"]),
);

// Categories, keyed by path ("oscilloscopes/benchtop-oscilloscopes").
const categories = new Map();
treeRows.forEach((r, i) => {
  const names = [r.Category, r.Subcategory, r["Third-level Category"]]
    .map(clean)
    .filter(Boolean);
  const catPath =
    clean(r["URL Path (suggested)"]).replace(/^\/+|\/+$/g, "") ||
    names.map(slugify).join("/");
  const segments = catPath.split("/");
  categories.set(catPath, {
    name: names.at(-1),
    slug: segments.at(-1),
    path: catPath,
    parentPath: segments.length > 1 ? segments.slice(0, -1).join("/") : null,
    level: segments.length,
    sortOrder: i,
  });
});
for (const c of categories.values()) {
  if (c.parentPath && !categories.has(c.parentPath)) {
    throw new Error(
      `Category "${c.path}" has no parent row "${c.parentPath}" in the tree`,
    );
  }
}

// Brands.
const brandNames = [...new Set(productRows.map((r) => clean(r.Brand)))].sort();

// SKUs grouped by "brand|product title".
const skusByProduct = new Map();
for (const r of skuRows) {
  const key = `${clean(r.Brand)}|${clean(r["Parent Product / Series"])}`;
  if (!skusByProduct.has(key)) skusByProduct.set(key, []);
  skusByProduct
    .get(key)
    .push({ sku: clean(r["Model / SKU"]), status: clean(r.Status) });
}

// Products.
const usedSlugs = new Set();
const usedSkus = new Set();
const problems = [];
const products = productRows.map((r) => {
  const title = clean(r["Product / Series"]);
  const brand = clean(r.Brand);
  const catPath = [
    r["Category Slug"],
    r["Subcategory Slug"],
    r["Third-level Slug"],
  ]
    .map(clean)
    .filter(Boolean)
    .join("/");
  if (!categories.has(catPath))
    problems.push(`"${title}": category "${catPath}" not in tree`);

  let slug = slugify(title);
  for (let n = 2; usedSlugs.has(slug); n++) slug = `${slugify(title)}-${n}`;
  usedSlugs.add(slug);

  const skus = skusByProduct.get(`${brand}|${title}`) ?? [];
  if (skus.length === 0) problems.push(`"${title}": no models in SKU List`);
  const variants = skus.map(({ sku, status }) => {
    // Rows with no model number ("—") get a code made from the product slug.
    let code =
      sku === "—" || sku === "-" ? slug.toUpperCase() : sku.toUpperCase();
    for (let n = 2; usedSkus.has(code); n++) code = `${code}-${n}`;
    usedSkus.add(code);
    return { sku: code, isEnabled: status !== "Obsolete" };
  });

  return {
    title,
    slug,
    brand,
    catPath,
    shortDescription: clean(r["Short Description"]),
    sourceUrl: clean(r["Source URL"]),
    isObsolete: clean(r.Status) === "Obsolete",
    variants,
  };
});

if (problems.length) {
  console.error(
    `Found ${problems.length} problem(s) in the Excel:\n- ${problems.join("\n- ")}`,
  );
  process.exit(1);
}

const byLevel = [1, 2, 3].map(
  (l) => [...categories.values()].filter((c) => c.level === l).length,
);
console.log(`Read ${file}`);
console.log(
  `  ${brandNames.length} brands (${brandNames.join(", ")}), ` +
    `${categories.size} categories (${byLevel.join(" / ")} by level), ` +
    `${products.length} products, ${usedSkus.size} models`,
);
if (dryRun) {
  console.log("Dry run: nothing written.");
  process.exit(0);
}

// ---------- 2. Write to MongoDB (add missing only) ----------

await connectDB();
await Promise.all([
  Brand.createIndexes(),
  Category.createIndexes(),
  Product.createIndexes(),
]);

// Brands
const brandRes = await Brand.bulkWrite(
  brandNames.map((name) => ({
    updateOne: {
      filter: { slug: slugify(name) },
      update: { $setOnInsert: { name, slug: slugify(name), isActive: true } },
      upsert: true,
    },
  })),
);
const brandIds = new Map(
  (await Brand.find({}, "name slug").lean()).map((b) => [b.slug, b._id]),
);

// Categories, one level at a time so parents exist before children.
let categoriesAdded = 0;
const catDocs = new Map(); // path -> { _id, ancestors }
for (const level of [1, 2, 3]) {
  const rows = [...categories.values()].filter((c) => c.level === level);
  const res = await Category.bulkWrite(
    rows.map((c) => {
      const parent = c.parentPath ? catDocs.get(c.parentPath) : null;
      return {
        updateOne: {
          filter: { path: c.path },
          update: {
            $setOnInsert: {
              name: c.name,
              slug: c.slug,
              path: c.path,
              level: c.level,
              parent: parent?._id ?? null,
              ancestors: parent ? [...parent.ancestors, parent._id] : [],
              sortOrder: c.sortOrder,
              isActive: true,
            },
          },
          upsert: true,
        },
      };
    }),
  );
  categoriesAdded += res.upsertedCount;
  for (const d of await Category.find({ level }, "path ancestors").lean()) {
    catDocs.set(d.path, d);
  }
}

// Products: insert new ones; for existing ones only add models that are missing.
// A product counts as existing if its slug OR any of its model numbers is already
// in the database, so renaming a product or its slug in the admin is safe.
const inDb = await Product.find({}, "slug variants.sku").lean();
const bySlug = new Map(inDb.map((p) => [p.slug, p]));
const bySku = new Map(inDb.flatMap((p) => p.variants.map((v) => [v.sku, p])));
const ops = [];
let productsAdded = 0;
let modelsAdded = 0;
for (const p of products) {
  const cat = catDocs.get(p.catPath);
  const current =
    bySlug.get(p.slug) ?? p.variants.map((v) => bySku.get(v.sku)).find(Boolean);
  if (!current) {
    productsAdded++;
    modelsAdded += p.variants.length;
    ops.push({
      insertOne: {
        document: {
          title: p.title,
          slug: p.slug,
          brand: brandIds.get(slugify(p.brand)),
          category: cat._id,
          categoryTrail: [...cat.ancestors, cat._id],
          shortDescription: p.shortDescription,
          sourceUrl: p.sourceUrl,
          isObsolete: p.isObsolete,
          isEnabled: false,
          variants: p.variants,
          // No prices yet, so nothing is purchasable (see deriveVariantFields).
          minPrice: null,
          maxPrice: null,
          inStock: false,
          isPurchasable: false,
        },
      },
    });
  } else {
    const missing = p.variants.filter((v) => !bySku.has(v.sku));
    if (missing.length) {
      modelsAdded += missing.length;
      ops.push({
        updateOne: {
          filter: { _id: current._id },
          update: { $push: { variants: { $each: missing } } },
        },
      });
    }
  }
}
if (ops.length) await Product.bulkWrite(ops, { ordered: true });

const totals = {
  brands: await Brand.countDocuments(),
  categories: await Category.countDocuments(),
  products: await Product.countDocuments(),
  models:
    (
      await Product.aggregate([
        { $project: { n: { $size: "$variants" } } },
        { $group: { _id: null, n: { $sum: "$n" } } },
      ])
    )[0]?.n ?? 0,
};
console.log(
  `Added: ${brandRes.upsertedCount} brands, ${categoriesAdded} categories, ` +
    `${productsAdded} products, ${modelsAdded} models`,
);
console.log(
  `In database: ${totals.brands} brands, ${totals.categories} categories, ` +
    `${totals.products} products, ${totals.models} models`,
);
await mongoose.disconnect();
