"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth-guards";
import { PRODUCTS_TAG } from "@/lib/catalog";
import { connectDB } from "@/lib/db";
import Product from "@/models/Product";
import { readPriceSheet } from "./sheet";

const MAX_BYTES = 900 * 1024;
const FIELDS = ["price", "mrp", "stock", "gstRate", "hsn"];

// Step 1: read the uploaded sheet and list what would change. Nothing is saved.
export async function previewPriceSheet(_prev, formData) {
  await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Choose an .xlsx or .csv file first." };
  }
  if (!/\.(xlsx|xls|csv)$/i.test(file.name)) {
    return { error: "Upload an .xlsx or .csv file." };
  }
  if (file.size > MAX_BYTES)
    return { error: "The file is larger than 900 KB." };

  let sheet;
  try {
    sheet = readPriceSheet(
      Buffer.from(await file.arrayBuffer()),
      /\.csv$/i.test(file.name),
    );
  } catch {
    return {
      error:
        "This file could not be read. Save it as .xlsx or .csv and try again.",
    };
  }
  if (sheet.fatal) return { error: sheet.fatal };

  await connectDB();
  const products = await Product.find({
    "variants.sku": { $in: sheet.rows.map((r) => r.sku) },
  })
    .select("title variants")
    .lean();
  const bySku = new Map();
  for (const p of products) {
    for (const v of p.variants) bySku.set(v.sku, { title: p.title, v });
  }

  const changes = [];
  const unknown = [];
  const errors = [...sheet.errors];
  let unchanged = 0;
  for (const row of sheet.rows) {
    const found = bySku.get(row.sku);
    if (!found) {
      unknown.push(row.sku);
      continue;
    }
    const after = { ...found.v };
    const diff = {};
    for (const f of FIELDS) {
      if (row[f] !== undefined && row[f] !== (found.v[f] ?? null)) {
        diff[f] = { from: found.v[f] ?? null, to: row[f] };
        after[f] = row[f];
      }
    }
    if (after.mrp != null && after.price != null && after.mrp < after.price) {
      errors.push({
        line: row.line,
        sku: row.sku,
        message: "MRP would be lower than the price",
      });
      continue;
    }
    if (Object.keys(diff).length === 0) unchanged++;
    else changes.push({ sku: row.sku, title: found.title, diff });
  }

  return {
    fileName: file.name,
    changes,
    unknown,
    errors: errors.sort((a, b) => a.line - b.line),
    unchanged,
  };
}

const Change = z.object({
  sku: z.string().min(1).max(60),
  diff: z.object({
    price: z.object({ to: z.number().int().positive() }).optional(),
    mrp: z.object({ to: z.number().int().positive() }).optional(),
    stock: z.object({ to: z.number().int().min(0) }).optional(),
    gstRate: z.object({ to: z.number().min(0).max(28) }).optional(),
    hsn: z.object({ to: z.string().regex(/^(\d{4}|\d{6}|\d{8})$/) }).optional(),
  }),
});

// Step 2: save exactly the changes that were previewed.
export async function applyPriceChanges(changesJson) {
  await requireAdmin();
  let changes;
  try {
    changes = z.array(Change).max(5000).parse(JSON.parse(changesJson));
  } catch {
    return { error: "The preview is no longer valid. Upload the file again." };
  }
  await connectDB();
  const bySku = new Map(changes.map((c) => [c.sku, c.diff]));
  const products = await Product.find({
    "variants.sku": { $in: [...bySku.keys()] },
  });

  let models = 0;
  for (const product of products) {
    for (const v of product.variants) {
      const diff = bySku.get(v.sku);
      if (!diff) continue;
      for (const [field, { to }] of Object.entries(diff)) v[field] = to;
      models++;
    }
    await product.save(); // recomputes the product's price range and stock flags
  }
  updateTag(PRODUCTS_TAG);
  return { applied: models, products: products.length };
}
