"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth-guards";
import { BANNERS_TAG } from "@/lib/catalog";
import { destroyImages } from "@/lib/cloudinary";
import { connectDB } from "@/lib/db";
import { imageField, objectId, parseJson } from "@/lib/validators/admin";
import { fieldErrors } from "@/lib/validators/auth";
import HomeBanner from "@/models/HomeBanner";

// A page on this site ("/products") or a full https:// address.
const link = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) => v === "" || /^\/(?!\/)/.test(v) || /^https:\/\/\S+$/.test(v),
    "Use a page on this site like /products, or a full https:// address",
  );

const BannerInput = z
  .object({
    image: imageField("banners").nullable(),
    mobileImage: imageField("banners").nullable(),
    heading: z.string().trim().max(80),
    highlight: z.string().trim().max(80),
    text: z.string().trim().max(300),
    buttonLabel: z.string().trim().max(40),
    link,
    sortOrder: z.coerce
      .number({ error: "Enter a number" })
      .int("Enter a whole number")
      .min(0)
      .max(999),
    isActive: z.boolean(),
  })
  .refine((v) => v.image, {
    path: ["image"],
    message: "Upload the slide image",
  })
  .refine((v) => !v.buttonLabel || v.link, {
    path: ["link"],
    message: "Add the page the button opens",
  });

// Create (id = null) or update a slide. Bound with the id; used with useFormAction.
export async function saveBanner(id, _prev, formData) {
  await requireAdmin();
  const values = {
    image: parseJson(formData.get("image")),
    mobileImage: parseJson(formData.get("mobileImage")),
    heading: String(formData.get("heading") ?? ""),
    highlight: String(formData.get("highlight") ?? ""),
    text: String(formData.get("text") ?? ""),
    buttonLabel: String(formData.get("buttonLabel") ?? ""),
    link: String(formData.get("link") ?? ""),
    sortOrder: String(formData.get("sortOrder") ?? "0") || "0",
    isActive: formData.get("isActive") === "on",
  };
  const fail = (errors, message) => ({ errors, message, values });

  const parsed = BannerInput.safeParse(values);
  if (!parsed.success)
    return fail(
      fieldErrors(parsed.error),
      "Please fix the highlighted fields.",
    );
  const data = parsed.data;

  await connectDB();
  const existing = id ? await HomeBanner.findById(id) : null;
  if (id && !existing) return fail({}, "This slide no longer exists.");

  const oldImages = [
    existing?.image?.publicId,
    existing?.mobileImage?.publicId,
  ];
  const doc = existing ?? new HomeBanner();
  doc.set({
    image: data.image,
    heading: data.heading,
    highlight: data.highlight,
    text: data.text,
    buttonLabel: data.buttonLabel,
    link: data.link,
    sortOrder: data.sortOrder,
    isActive: data.isActive,
  });
  doc.mobileImage = data.mobileImage ?? undefined;
  await doc.save();

  const kept = new Set([data.image.publicId, data.mobileImage?.publicId]);
  const gone = oldImages.filter((p) => p && !kept.has(p));
  if (gone.length) await destroyImages(gone);
  updateTag(BANNERS_TAG);
  redirect("/admin/banners");
}

export async function toggleBannerActive(id) {
  await requireAdmin();
  if (!objectId.safeParse(id).success) return { error: "Invalid slide" };
  await connectDB();
  const banner = await HomeBanner.findById(id).select("isActive");
  if (!banner) return { error: "This slide no longer exists." };
  banner.isActive = !banner.isActive;
  // Keeps the row where it is in the list.
  await banner.save({ timestamps: false });
  updateTag(BANNERS_TAG);
  refresh();
}

export async function deleteBanner(id) {
  await requireAdmin();
  if (!objectId.safeParse(id).success) return { error: "Invalid slide" };
  await connectDB();
  const banner = await HomeBanner.findById(id).select("image mobileImage");
  if (!banner) return { error: "This slide no longer exists." };
  await banner.deleteOne();
  const images = [banner.image?.publicId, banner.mobileImage?.publicId];
  await destroyImages(images.filter(Boolean));
  updateTag(BANNERS_TAG);
  refresh();
}
