"use server";

import { requireAdmin } from "@/lib/auth-guards";
import { createUploadSignature } from "@/lib/cloudinary";

const FOLDERS = [
  "categories",
  "products",
  "articles",
  "pages",
  "brands",
  "banners",
];

// Gives an admin's browser a short-lived signature to upload one image straight to Cloudinary.
export async function getUploadSignature(folder) {
  await requireAdmin();
  if (!FOLDERS.includes(folder)) throw new Error("Unknown upload folder");
  return createUploadSignature(folder);
}
