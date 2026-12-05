"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth-guards";
import { PRODUCTS_TAG } from "@/lib/catalog";
import { destroyImages } from "@/lib/cloudinary";
import { connectDB } from "@/lib/db";
import { parseRupees } from "@/lib/money";
import { sanitizeDescription } from "@/lib/sanitize-description";
import { slugify } from "@/lib/slugify";
import { compactSheet, MAX_SHEET } from "@/lib/spec-sheet";
import {
  imageField,
  objectId,
  parseJson,
  pathErrors,
  slug,
  slugMadeFromName,
} from "@/lib/validators/admin";
import Brand from "@/models/Brand";
import Category from "@/models/Category";
import Coupon from "@/models/Coupon";
import Order from "@/models/Order";
import Product from "@/models/Product";
import { getCategoryOptions } from "./data";

// Rupees typed in the form -> paise. Blank -> null (not priced yet).
const rupees = (label) =>
  z
    .union([z.string(), z.number(), z.null()])
    .transform((v) => parseRupees(v))
    .refine(
      (v) => v === null || Number.isFinite(v),
      `${label}: enter an amount like 12500 or 12500.50`,
    )
    .refine((v) => v === null || v > 0, `${label} must be more than zero`);

const Variant = z
  .object({
    _id: objectId.optional(),
    sku: z
      .string()
      .trim()
      .min(1, "Enter the model number")
      .max(60)
      .transform((s) => s.toUpperCase()),
    price: rupees("Price"),
    mrp: rupees("MRP"),
    stock: z.coerce
      .number()
      .int("Whole units only")
      .min(0, "Cannot be negative")
      .max(1_000_000),
    gstRate: z.coerce.number().min(0, "0–28%").max(28, "0–28%"),
    hsn: z
      .string()
      .trim()
      .regex(/^(\d{4}|\d{6}|\d{8})?$/, "HSN is 4, 6 or 8 digits")
      .default(""),
    isEnabled: z.boolean(),
  })
  .refine((v) => v.mrp === null || v.price === null || v.mrp >= v.price, {
    message: "MRP is lower than the price",
    path: ["mrp"],
  });

const sheetText = z
  .string()
  .trim()
  .max(MAX_SHEET.text, "This text is too long");
const SpecSheetInput = z
  .object({
    models: z
      .array(
        z.object({
          name: z.string().trim().max(100, "Model name is too long"),
          description: sheetText,
        }),
      )
      .max(MAX_SHEET.models, `At most ${MAX_SHEET.models} models`),
    groups: z
      .array(
        z.object({
          title: z.string().trim().max(200, "Group title is too long"),
          rows: z.array(
            z.object({
              label: z.string().trim().max(300, "Spec name is too long"),
              values: z.array(sheetText).max(MAX_SHEET.models),
              key: z.boolean(),
            }),
          ),
        }),
      )
      .max(MAX_SHEET.groups, `At most ${MAX_SHEET.groups} groups`),
    datasheetUrl: z
      .string()
      .trim()
      .max(500)
      .refine(
        (v) => v === "" || /^https?:\/\/\S+$/i.test(v),
        "Enter a link that starts with https://",
      ),
    source: z.string().trim().max(500).default(""),
  })
  .refine(
    (s) => s.groups.reduce((n, g) => n + g.rows.length, 0) <= MAX_SHEET.rows,
    `At most ${MAX_SHEET.rows} spec rows`,
  );
const EMPTY_SHEET = { models: [], groups: [], datasheetUrl: "", source: "" };

const ProductInput = z.object({
  title: z.string().trim().min(1, "Enter a name").max(200),
  slug,
  brand: z.string().regex(/^[a-f0-9]{24}$/i, "Choose a brand"),
  category: z.string().regex(/^[a-f0-9]{24}$/i, "Choose a category"),
  shortDescription: z.string().trim().max(500),
  description: z.string().trim().max(20000),
  specs: z.record(z.string(), z.string().max(200)),
  extraSpecs: z
    .array(
      z.object({
        label: z.string().trim().min(1, "Enter a label").max(80),
        value: z.string().trim().min(1, "Enter a value").max(300),
      }),
    )
    .max(50),
  images: z.array(imageField("products")).max(12, "At most 12 images"),
  variants: z
    .array(Variant)
    .min(1, "Add at least one model")
    .max(100)
    .refine(
      (vs) => new Set(vs.map((v) => v.sku)).size === vs.length,
      "Two models have the same model number",
    ),
  isEnabled: z.boolean(),
  isObsolete: z.boolean(),
  isBestSeller: z.boolean(),
  specSheet: SpecSheetInput,
  seoTitle: z.string().trim().max(120),
  seoDescription: z.string().trim().max(320),
});

function readForm(formData) {
  const text = (k) => String(formData.get(k) ?? "");
  const title = text("title");
  return {
    title,
    slug: text("slug").trim() || slugify(title),
    brand: text("brand"),
    category: text("category"),
    shortDescription: text("shortDescription"),
    description: text("description"),
    specs: parseJson(formData.get("specs")) ?? {},
    extraSpecs: parseJson(formData.get("extraSpecs")) ?? [],
    images: parseJson(formData.get("images")) ?? [],
    variants: parseJson(formData.get("variants")) ?? [],
    isEnabled: formData.get("isEnabled") === "on",
    isObsolete: formData.get("isObsolete") === "on",
    isBestSeller: formData.get("isBestSeller") === "on",
    specSheet: parseJson(formData.get("specSheet")) ?? EMPTY_SHEET,
    seoTitle: text("seoTitle"),
    seoDescription: text("seoDescription"),
  };
}

// The spec sheet as stored, or null when nothing is in it.
function sheetToSave(input) {
  const sheet = compactSheet(input);
  return sheet.models.length || sheet.groups.length || sheet.datasheetUrl
    ? sheet
    : null;
}

// Where to go after saving: the product list, keeping its filters.
function listUrl(back) {
  const params = new URLSearchParams(typeof back === "string" ? back : "");
  const qs = params.toString();
  return qs ? `/admin/products?${qs}` : "/admin/products";
}

// Create (id = null) or update a product. Bound with the id; used with useActionState.
export async function saveProduct(id, _prev, formData) {
  await requireAdmin();
  const values = readForm(formData);
  const typedSlug = String(formData.get("slug") ?? "").trim();
  const fail = (errors, message = "Please fix the highlighted fields.") => ({
    errors: slugMadeFromName(errors, typedSlug, values.slug),
    message,
    // An empty Slug box stays empty, so a corrected name still sets the slug.
    values: { ...values, slug: typedSlug },
  });

  const parsed = ProductInput.safeParse(values);
  if (!parsed.success) {
    const errors = pathErrors(parsed.error);
    // With no name there is no slug to make from it; "Enter a name" says enough.
    if (errors.title && !String(formData.get("slug") ?? "").trim())
      delete errors.slug;
    return fail(errors);
  }
  const data = parsed.data;

  await connectDB();
  const existing = id ? await Product.findById(id) : null;
  if (id && !existing) return fail({}, "This product no longer exists.");

  const [brand, category, hasSubcategories] = await Promise.all([
    Brand.exists({ _id: data.brand }),
    Category.findById(data.category).select("ancestors").lean(),
    Category.exists({ parent: data.category }),
  ]);
  if (!brand) return fail({ brand: "Choose a brand" });
  if (!category) return fail({ category: "Choose a category" });
  // Products go in the last level, so every filter level can find them.
  if (hasSubcategories)
    return fail({
      category: "This category has subcategories. Choose one in the next box.",
    });

  // Spec values: only the category's fields, numbers stored as numbers.
  const option = (await getCategoryOptions()).find(
    (c) => c.id === data.category,
  );
  const specs = {};
  const specErrors = {};
  for (const f of option?.specFields ?? []) {
    const raw = data.specs[f.key]?.trim();
    if (!raw) continue;
    if (f.type === "number") {
      const n = Number(raw.replace(/,/g, ""));
      if (!Number.isFinite(n))
        specErrors[`specs.${f.key}`] = `${f.label} must be a number`;
      else specs[f.key] = n;
    } else {
      specs[f.key] = raw;
    }
  }
  if (Object.keys(specErrors).length) return fail(specErrors);

  if (await Product.exists({ slug: data.slug, _id: { $ne: existing?._id } })) {
    return fail({ slug: "Another product already uses this slug" });
  }
  const skus = data.variants.map((v) => v.sku);
  const clash = await Product.findOne({
    "variants.sku": { $in: skus },
    _id: { $ne: existing?._id },
  })
    .select("title variants.sku")
    .lean();
  if (clash) {
    const sku = clash.variants.find((v) => skus.includes(v.sku))?.sku;
    const row = skus.indexOf(sku);
    return fail({
      [`variants.${row}.sku`]: `${sku} is already used by "${clash.title}"`,
    });
  }

  const oldImageIds = existing?.images.map((i) => i.publicId) ?? [];
  const doc = existing ?? new Product();
  doc.set({
    title: data.title,
    slug: data.slug,
    brand: data.brand,
    category: data.category,
    categoryTrail: [...category.ancestors, category._id],
    shortDescription: data.shortDescription,
    description: sanitizeDescription(data.description),
    specs,
    extraSpecs: data.extraSpecs,
    images: data.images,
    // Keeping each model's _id means carts and orders keep pointing at it.
    variants: data.variants.map(({ _id, ...v }) => (_id ? { _id, ...v } : v)),
    isEnabled: data.isEnabled,
    isObsolete: data.isObsolete,
    isBestSeller: data.isBestSeller,
    specSheet: sheetToSave(data.specSheet),
    seo: { title: data.seoTitle, description: data.seoDescription },
  });
  try {
    await doc.save();
  } catch (err) {
    if (err?.code === 11000) {
      return fail(
        {},
        "A slug or model number is already in use. Please check them.",
      );
    }
    throw err;
  }

  const kept = new Set(data.images.map((i) => i.publicId));
  await destroyImages(oldImageIds.filter((pid) => !kept.has(pid)));

  updateTag(PRODUCTS_TAG);
  redirect(listUrl(formData.get("back")));
}

export async function toggleProductEnabled(id) {
  await requireAdmin();
  if (!objectId.safeParse(id).success) return { error: "Invalid product" };
  await connectDB();
  const product = await Product.findById(id).select("isEnabled");
  if (!product) return { error: "This product no longer exists." };
  product.isEnabled = !product.isEnabled;
  // Keep updatedAt, so the row stays in place in the list (sorted by it).
  await product.save({ timestamps: false });
  updateTag(PRODUCTS_TAG);
  refresh();
}

export async function toggleProductBestSeller(id) {
  await requireAdmin();
  if (!objectId.safeParse(id).success) return { error: "Invalid product" };
  await connectDB();
  const product = await Product.findById(id).select("isBestSeller");
  if (!product) return { error: "This product no longer exists." };
  product.isBestSeller = !product.isBestSeller;
  // Keep updatedAt, so the row stays in place in the list (sorted by it).
  await product.save({ timestamps: false });
  updateTag(PRODUCTS_TAG);
  refresh();
}

// Bulk switch from the list. `enable` is bound; ids come from the ticked rows.
export async function setProductsEnabled(enable, _prev, formData) {
  await requireAdmin();
  const ids = formData.getAll("ids").map(String);
  if (ids.length === 0) return { error: "Tick at least one product first." };
  if (!z.array(objectId).max(500).safeParse(ids).success) {
    return { error: "Invalid selection." };
  }
  await connectDB();
  const res = await Product.updateMany(
    { _id: { $in: ids } },
    { isEnabled: enable },
    { timestamps: false },
  );
  updateTag(PRODUCTS_TAG);
  refresh();
  return {
    message: `${res.modifiedCount} product(s) switched ${enable ? "on" : "off"}.`,
  };
}

export async function deleteProduct(id) {
  await requireAdmin();
  if (!objectId.safeParse(id).success) return { error: "Invalid product" };
  await connectDB();
  const product = await Product.findById(id).select("images contentImages");
  if (!product) return { error: "This product no longer exists." };

  const orders = await Order.countDocuments({ "items.product": id });
  if (orders > 0) {
    return {
      error: `It is in ${orders} order(s), so it is kept for their records. Switch it off instead.`,
    };
  }

  await product.deleteOne();
  await Coupon.updateMany({ products: id }, { $pull: { products: id } });
  await destroyImages(
    [...product.images, ...product.contentImages].map((i) => i.publicId),
  );
  updateTag(PRODUCTS_TAG);
  refresh();
}
