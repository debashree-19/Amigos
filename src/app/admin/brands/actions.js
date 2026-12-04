"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth-guards";
import { BRANDS_TAG, PRODUCTS_TAG } from "@/lib/catalog";
import { destroyImages } from "@/lib/cloudinary";
import { connectDB } from "@/lib/db";
import { slugify } from "@/lib/slugify";
import { imageField, objectId, parseJson, slug } from "@/lib/validators/admin";
import { fieldErrors } from "@/lib/validators/auth";
import Brand from "@/models/Brand";
import Coupon from "@/models/Coupon";
import Product from "@/models/Product";

const BrandInput = z.object({
  name: z.string().trim().min(1, "Enter a name").max(60),
  slug,
  isActive: z.boolean(),
  logo: imageField("brands").nullable(),
});

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function expireCaches() {
  updateTag(BRANDS_TAG);
  updateTag(PRODUCTS_TAG);
}

// Create (id = null) or update a brand. Bound with the id; used with useFormAction.
export async function saveBrand(id, _prev, formData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "");
  const typedSlug = String(formData.get("slug") ?? "").trim();
  const values = {
    name,
    slug: typedSlug || slugify(name),
    isActive: formData.get("isActive") === "on",
    logo: parseJson(formData.get("logo")),
  };
  // An empty Slug box stays empty after an error, so a corrected name still sets it.
  const fail = (errors, message) => ({
    errors,
    message,
    values: { ...values, slug: typedSlug },
  });

  const parsed = BrandInput.safeParse(values);
  if (!parsed.success)
    return fail(
      fieldErrors(parsed.error),
      "Please fix the highlighted fields.",
    );
  const data = parsed.data;

  await connectDB();
  const existing = id ? await Brand.findById(id) : null;
  if (id && !existing) return fail({}, "This brand no longer exists.");

  const others = { _id: { $ne: existing?._id } };
  const [sameName, sameSlug] = await Promise.all([
    Brand.exists({
      ...others,
      name: new RegExp(`^${escapeRegex(data.name)}$`, "i"),
    }),
    Brand.exists({ ...others, slug: data.slug }),
  ]);
  if (sameName) return fail({ name: "Another brand already has this name" });
  if (sameSlug) {
    return fail({
      slug: typedSlug
        ? "Another brand already uses this slug"
        : `The slug made from this name ("${data.slug}") is taken. Enter a different slug.`,
    });
  }

  const oldLogo = existing?.logo?.publicId;
  const doc = existing ?? new Brand();
  doc.set({ name: data.name, slug: data.slug, isActive: data.isActive });
  doc.logo = data.logo ?? undefined;
  try {
    await doc.save();
  } catch (err) {
    if (err?.code === 11000)
      return fail({ slug: "Another brand already uses this slug" });
    throw err;
  }

  if (oldLogo && oldLogo !== data.logo?.publicId)
    await destroyImages([oldLogo]);
  expireCaches();
  redirect("/admin/brands");
}

export async function toggleBrandActive(id) {
  await requireAdmin();
  if (!objectId.safeParse(id).success) return { error: "Invalid brand" };
  await connectDB();
  const brand = await Brand.findById(id).select("isActive");
  if (!brand) return { error: "This brand no longer exists." };
  brand.isActive = !brand.isActive;
  await brand.save();
  expireCaches();
  refresh();
}

export async function deleteBrand(id) {
  await requireAdmin();
  if (!objectId.safeParse(id).success) return { error: "Invalid brand" };
  await connectDB();
  const brand = await Brand.findById(id).select("logo");
  if (!brand) return { error: "This brand no longer exists." };

  const products = await Product.countDocuments({ brand: id });
  if (products > 0) {
    return {
      error: `Move or delete its ${products} ${products === 1 ? "product" : "products"} first, or switch the brand off.`,
    };
  }

  await brand.deleteOne();
  await Coupon.updateMany({ brands: id }, { $pull: { brands: id } });
  if (brand.logo?.publicId) await destroyImages([brand.logo.publicId]);
  expireCaches();
  refresh();
}
