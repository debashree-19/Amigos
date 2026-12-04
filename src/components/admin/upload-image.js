"use client";

import { getUploadSignature } from "@/app/admin/upload-actions";

const MAX_BYTES = 10 * 1024 * 1024; // Cloudinary free plan limit per image
export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/avif";

// Uploads one image straight from the browser to Cloudinary, signed by the
// server. Returns { url, publicId }; throws an Error with a readable message.
export async function uploadImage(file, folder) {
  if (!IMAGE_ACCEPT.split(",").includes(file.type)) {
    throw new Error("Use a JPG, PNG, WebP or AVIF image.");
  }
  if (file.size > MAX_BYTES) throw new Error("Image is larger than 10 MB.");
  const { uploadUrl, ...params } = await getUploadSignature(folder);
  const body = new FormData();
  body.append("file", file);
  for (const [k, v] of Object.entries(params)) body.append(k, v);
  const res = await fetch(uploadUrl, { method: "POST", body });
  const data = await res.json();
  if (!res.ok)
    throw new Error(data.error?.message ?? "Upload failed. Please try again.");
  return { url: data.secure_url, publicId: data.public_id };
}
