"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth-guards";
import { ARTICLES_TAG } from "@/lib/catalog";
import { destroyImages, publicIdsInHtml } from "@/lib/cloudinary";
import { connectDB } from "@/lib/db";
import { sanitizeDescription } from "@/lib/sanitize-description";
import { slugify } from "@/lib/slugify";
import {
  imageField,
  objectId,
  parseJson,
  slug,
  slugMadeFromName,
} from "@/lib/validators/admin";
import { fieldErrors } from "@/lib/validators/auth";
import Blog from "@/models/Blog";
import { SECTIONS } from "./sections";

const ArticleInput = z.object({
  title: z.string().trim().min(1, "Enter a title").max(200),
  slug,
  excerpt: z.string().trim().max(300),
  cover: imageField("articles").nullable(),
  content: z.string().max(300_000, "The article is too long"),
  status: z.enum(["draft", "published"]),
});

// Only images uploaded for articles are ever deleted: an article may also show
// an image copied from a product, which must stay.
const articleImages = (html) =>
  publicIdsInHtml(html).filter((id) => id.startsWith("amigos/articles/"));

// Article images that were in `before` but are gone from `after`.
const removedImages = (before, after) => {
  const kept = new Set(articleImages(after));
  return articleImages(before).filter((id) => !kept.has(id));
};

// Create (id = null) or update an article in a section. Bound with both.
export async function saveArticle(section, id, _prev, formData) {
  const admin = await requireAdmin();
  if (!SECTIONS[section]) throw new Error("Unknown section");
  const title = String(formData.get("title") ?? "");
  const values = {
    title,
    slug: String(formData.get("slug") ?? "").trim() || slugify(title),
    excerpt: String(formData.get("excerpt") ?? ""),
    cover: parseJson(formData.get("cover")),
    content: String(formData.get("content") ?? ""),
    status: formData.get("status") === "published" ? "published" : "draft",
  };
  const typedSlug = String(formData.get("slug") ?? "").trim();
  const fail = (errors, message = "Please fix the highlighted fields.") => ({
    errors: slugMadeFromName(errors, typedSlug, values.slug),
    message,
    // An empty Slug box stays empty, so a corrected title still sets the slug.
    values: { ...values, slug: typedSlug },
  });

  const parsed = ArticleInput.safeParse(values);
  const errors = parsed.success ? {} : fieldErrors(parsed.error);
  if (!title.trim() && !String(formData.get("slug") ?? "").trim())
    delete errors.slug; // the title error says it all
  const content = sanitizeDescription(values.content);
  if (values.status === "published" && !content.replace(/<[^>]+>/g, "").trim())
    errors.content = "Write the article before publishing it";
  if (Object.keys(errors).length) return fail(errors);
  const data = parsed.data;

  await connectDB();
  const existing = id ? await Blog.findOne({ _id: id, section }) : null;
  if (id && !existing) return fail({}, "This article no longer exists.");
  if (await Blog.exists({ slug: data.slug, _id: { $ne: existing?._id } }))
    return fail({ slug: "Another article already uses this slug" });

  const old = existing && {
    coverId: existing.cover?.publicId,
    content: existing.content,
  };
  const doc = existing ?? new Blog({ section, author: admin.id });
  doc.set({
    title: data.title,
    slug: data.slug,
    excerpt: data.excerpt,
    content,
    status: data.status,
  });
  doc.cover = data.cover ?? undefined;
  // The date it first went live; kept if it is unpublished and published again.
  if (data.status === "published" && !doc.publishedAt)
    doc.publishedAt = new Date();

  try {
    await doc.save();
  } catch (err) {
    if (err?.code === 11000)
      return fail({ slug: "Another article already uses this slug" });
    throw err;
  }

  if (old) {
    const gone = removedImages(old.content, content);
    if (old.coverId && old.coverId !== data.cover?.publicId)
      gone.push(old.coverId);
    await destroyImages(gone);
  }
  updateTag(ARTICLES_TAG);
  redirect(SECTIONS[section].base);
}

export async function toggleArticlePublished(id) {
  await requireAdmin();
  if (!objectId.safeParse(id).success) return { error: "Invalid article" };
  await connectDB();
  const doc = await Blog.findById(id).select("status publishedAt content");
  if (!doc) return { error: "This article no longer exists." };
  if (doc.status === "draft" && !doc.content.replace(/<[^>]+>/g, "").trim())
    return { error: "Write the article before publishing it." };
  doc.status = doc.status === "published" ? "draft" : "published";
  if (doc.status === "published" && !doc.publishedAt)
    doc.publishedAt = new Date();
  await doc.save();
  updateTag(ARTICLES_TAG);
  refresh();
}

export async function deleteArticle(id) {
  await requireAdmin();
  if (!objectId.safeParse(id).success) return { error: "Invalid article" };
  await connectDB();
  const doc = await Blog.findById(id).select("cover content");
  if (!doc) return { error: "This article no longer exists." };
  await doc.deleteOne();
  await destroyImages([doc.cover?.publicId, ...articleImages(doc.content)]);
  updateTag(ARTICLES_TAG);
  refresh();
}
