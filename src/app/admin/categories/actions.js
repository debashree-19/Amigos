"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth-guards";
import { CATEGORIES_TAG } from "@/lib/catalog";
import { destroyImages } from "@/lib/cloudinary";
import { connectDB } from "@/lib/db";
import { slugify } from "@/lib/slugify";
import {
  imageField,
  objectId,
  parseJson,
  slug,
  slugMadeFromName,
} from "@/lib/validators/admin";
import { fieldErrors } from "@/lib/validators/auth";
import Category from "@/models/Category";
import Coupon from "@/models/Coupon";
import Product from "@/models/Product";

const MAX_LEVEL = 3;

const SpecField = z.object({
  key: z
    .string()
    .trim()
    .regex(
      /^[a-z][a-z0-9_]*$/,
      "Spec keys must start with a letter and use a–z, 0–9 and _",
    )
    .max(40),
  label: z.string().trim().min(1, "Every spec field needs a label").max(60),
  unit: z.string().trim().max(20).default(""),
  type: z.enum(["number", "text"]),
  filterable: z.boolean(),
});

const CategoryInput = z.object({
  name: z.string().trim().min(1, "Enter a name").max(100),
  slug,
  parent: objectId.nullable(),
  description: z.string().trim().max(2000),
  sortOrder: z.coerce.number().int("Use a whole number").min(-9999).max(9999),
  isActive: z.boolean(),
  image: imageField("categories").nullable(),
  specFields: z
    .array(SpecField, "Invalid spec fields")
    .max(30)
    .refine(
      (fields) => new Set(fields.map((f) => f.key)).size === fields.length,
      "Two spec fields have the same key",
    ),
});

function readForm(formData) {
  const name = String(formData.get("name") ?? "");
  const specs = parseJson(formData.get("specFields"));
  return {
    name,
    slug: String(formData.get("slug") ?? "").trim() || slugify(name),
    parent: String(formData.get("parent") ?? "") || null,
    description: String(formData.get("description") ?? ""),
    sortOrder: String(formData.get("sortOrder") ?? "") || 0,
    isActive: formData.get("isActive") === "on",
    image: parseJson(formData.get("image")),
    specFields: Array.isArray(specs)
      ? specs.map((f) => ({
          ...f,
          key: f.key?.trim() || slugify(f.label ?? "").replace(/-/g, "_"),
        }))
      : (specs ?? []),
  };
}

// Create (id = null) or update a category. Bound with the id; used with useActionState.
export async function saveCategory(id, _prev, formData) {
  await requireAdmin();
  const values = readForm(formData);
  const typedSlug = String(formData.get("slug") ?? "").trim();
  const fail = (errors, message) => ({
    errors: slugMadeFromName(errors, typedSlug, values.slug),
    message,
    // An empty Slug box stays empty, so a corrected name still sets the slug.
    values: { ...values, slug: typedSlug, sortOrder: String(values.sortOrder) },
  });

  const parsed = CategoryInput.safeParse(values);
  if (!parsed.success)
    return fail(
      fieldErrors(parsed.error),
      "Please fix the highlighted fields.",
    );
  const data = parsed.data;

  await connectDB();
  const existing = id ? await Category.findById(id) : null;
  if (id && !existing) return fail({}, "This category no longer exists.");

  let parent = null;
  if (data.parent) {
    parent = await Category.findById(data.parent).lean();
    if (!parent) return fail({ parent: "Parent category not found" });
    if (
      existing &&
      (parent._id.equals(existing._id) ||
        parent.ancestors.some((a) => a.equals(existing._id)))
    ) {
      return fail({
        parent:
          "A category cannot be placed under itself or its own subcategory",
      });
    }
  }

  const level = parent ? parent.level + 1 : 1;
  const path = parent ? `${parent.path}/${data.slug}` : data.slug;
  const ancestors = parent ? [...parent.ancestors, parent._id] : [];

  // The whole subtree must still fit within three levels after a move.
  const descendants = existing
    ? await Category.find({ ancestors: existing._id })
        .select("path ancestors level")
        .lean()
    : [];
  const depthBelow = Math.max(
    0,
    ...descendants.map((d) => d.level - existing.level),
  );
  if (level + depthBelow > MAX_LEVEL) {
    return fail({
      parent: depthBelow
        ? `This category has ${depthBelow} level(s) of subcategories, so it cannot go that deep (max ${MAX_LEVEL} levels).`
        : `Categories go at most ${MAX_LEVEL} levels deep.`,
    });
  }

  if (await Category.exists({ path, _id: { $ne: existing?._id } })) {
    return fail({
      slug: "Another category under the same parent already uses this slug",
    });
  }

  const old = existing && {
    path: existing.path,
    ancestors: existing.ancestors.map(String).join(),
    imageId: existing.image?.publicId,
  };

  const doc = existing ?? new Category();
  doc.set({
    name: data.name,
    slug: data.slug,
    parent: parent?._id ?? null,
    level,
    path,
    ancestors,
    description: data.description,
    sortOrder: data.sortOrder,
    isActive: data.isActive,
    specFields: data.specFields,
  });
  doc.image = data.image ?? undefined;

  try {
    await doc.save();
  } catch (err) {
    if (err?.code === 11000) {
      return fail({
        slug: "Another category under the same parent already uses this slug",
      });
    }
    throw err;
  }

  if (old && old.path !== path && descendants.length > 0) {
    // Re-root every subcategory under the new path and ancestor list.
    await Category.bulkWrite(
      descendants.map((d) => {
        const below = d.ancestors.slice(
          d.ancestors.findIndex((a) => a.equals(doc._id)) + 1,
        );
        const newAncestors = [...ancestors, doc._id, ...below];
        return {
          updateOne: {
            filter: { _id: d._id },
            update: {
              $set: {
                path: path + d.path.slice(old.path.length),
                ancestors: newAncestors,
                level: newAncestors.length + 1,
              },
            },
          },
        };
      }),
    );
  }

  if (old && old.ancestors !== ancestors.map(String).join()) {
    // Products keep their category plus every category above it, for filtering.
    const moved = await Category.find({
      $or: [{ _id: doc._id }, { ancestors: doc._id }],
    })
      .select("ancestors")
      .lean();
    await Product.bulkWrite(
      moved.map((c) => ({
        updateMany: {
          filter: { category: c._id },
          update: { $set: { categoryTrail: [...c.ancestors, c._id] } },
        },
      })),
    );
  }

  if (old?.imageId && old.imageId !== data.image?.publicId) {
    await destroyImages([old.imageId]);
  }

  updateTag(CATEGORIES_TAG);
  redirect("/admin/categories");
}

export async function toggleCategoryActive(id) {
  await requireAdmin();
  if (!objectId.safeParse(id).success) return { error: "Invalid category" };
  await connectDB();
  const cat = await Category.findById(id).select("isActive");
  if (!cat) return { error: "This category no longer exists." };
  cat.isActive = !cat.isActive;
  await cat.save();
  updateTag(CATEGORIES_TAG);
  refresh();
}

export async function deleteCategory(id) {
  await requireAdmin();
  if (!objectId.safeParse(id).success) return { error: "Invalid category" };
  await connectDB();
  const cat = await Category.findById(id).select("image");
  if (!cat) return { error: "This category no longer exists." };

  const [children, products] = await Promise.all([
    Category.countDocuments({ parent: id }),
    Product.countDocuments({ categoryTrail: id }),
  ]);
  if (children > 0) {
    return { error: `Move or delete its ${children} subcategories first.` };
  }
  if (products > 0) {
    return {
      error: `Move its ${products} products to another category first.`,
    };
  }

  await cat.deleteOne();
  await Coupon.updateMany({ categories: id }, { $pull: { categories: id } });
  if (cat.image?.publicId) await destroyImages([cat.image.publicId]);
  updateTag(CATEGORIES_TAG);
  refresh();
}
