"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth-guards";
import { PAGES_TAG } from "@/lib/catalog";
import { destroyImages, publicIdsInHtml } from "@/lib/cloudinary";
import { connectDB } from "@/lib/db";
import { sanitizeDescription } from "@/lib/sanitize-description";
import Page from "@/models/Page";
import { CONTENT_PAGES } from "./content-pages";

// Only images uploaded for pages are ever deleted.
const pageImages = (html) =>
  publicIdsInHtml(html).filter((id) => id.startsWith("amigos/pages/"));

// Save one of the fixed content pages. Bound with its slug.
export async function savePage(slug, _prev, formData) {
  await requireAdmin();
  if (!CONTENT_PAGES[slug]) throw new Error("Unknown page");
  const values = {
    title: String(formData.get("title") ?? "").trim(),
    content: String(formData.get("content") ?? ""),
  };
  const errors = {};
  if (!values.title) errors.title = "Enter a title";
  else if (values.title.length > 120)
    errors.title = "Keep the title under 120 characters";
  if (values.content.length > 300_000) errors.content = "The page is too long";
  if (Object.keys(errors).length)
    return { errors, message: "Please fix the highlighted fields.", values };

  await connectDB();
  const content = sanitizeDescription(values.content);
  const before = await Page.findOneAndUpdate(
    { slug },
    { $set: { title: values.title, content } },
    { upsert: true },
  ).lean();

  const kept = new Set(pageImages(content));
  await destroyImages(
    pageImages(before?.content).filter((id) => !kept.has(id)),
  );
  updateTag(PAGES_TAG);
  redirect("/admin/pages");
}
