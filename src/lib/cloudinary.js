import crypto from "node:crypto";

// Minimal Cloudinary helpers (no SDK needed): signed browser uploads and deletion.

const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } =
  process.env;

// Every upload is shrunk to fit 2000×2000 and limited to common image formats,
// to keep storage within the free plan. These are part of the signature, so a
// browser cannot change them.
const UPLOAD_RULES = {
  transformation: "c_limit,w_2000,h_2000",
  allowed_formats: "jpg,jpeg,png,webp,avif",
};

function sign(params) {
  const toSign = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return crypto
    .createHash("sha1")
    .update(toSign + CLOUDINARY_API_SECRET)
    .digest("hex");
}

// Parameters the browser sends along with the file to upload directly to Cloudinary.
export function createUploadSignature(folder) {
  const params = {
    folder: `amigos/${folder}`,
    timestamp: Math.round(Date.now() / 1000),
    ...UPLOAD_RULES,
  };
  return {
    ...params,
    signature: sign(params),
    api_key: CLOUDINARY_API_KEY,
    uploadUrl: `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
  };
}

// Upload an image from the server (used by the content import). Same size and
// format rules as browser uploads. Returns { url, publicId }.
export async function uploadImageBuffer(buffer, fileName, folder) {
  const { uploadUrl, ...params } = createUploadSignature(folder);
  const body = new FormData();
  body.append("file", new Blob([buffer]), fileName);
  for (const [k, v] of Object.entries(params)) body.append(k, String(v));
  const res = await fetch(uploadUrl, { method: "POST", body });
  const data = await res.json();
  if (!res.ok)
    throw new Error(data.error?.message ?? `Upload failed (${res.status})`);
  return { url: data.secure_url, publicId: data.public_id };
}

// Public ids of our own Cloudinary images in a piece of HTML, e.g.
// ".../image/upload/v123/amigos/articles/abc.jpg" -> "amigos/articles/abc".
export function publicIdsInHtml(html) {
  const base = `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/upload/`;
  const ids = [];
  for (const [, src] of String(html ?? "").matchAll(
    /<img[^>]+src="([^"]+)"/g,
  )) {
    if (!src.startsWith(base)) continue;
    const path = src.slice(base.length).replace(/^v\d+\//, "");
    ids.push(path.replace(/\.[a-z0-9]+$/i, ""));
  }
  return ids;
}

// Delete images by public id. Errors are logged, not thrown: a leftover image
// must never stop a product or category from being saved or deleted.
export async function destroyImages(publicIds) {
  const ids = [...new Set(publicIds.filter(Boolean))];
  for (let i = 0; i < ids.length; i += 100) {
    const query = ids
      .slice(i, i + 100)
      .map((id) => `public_ids[]=${encodeURIComponent(id)}`)
      .join("&");
    try {
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/resources/image/upload?${query}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Basic ${Buffer.from(`${CLOUDINARY_API_KEY}:${CLOUDINARY_API_SECRET}`).toString("base64")}`,
          },
        },
      );
      if (!res.ok)
        console.error(
          "Cloudinary delete failed:",
          res.status,
          await res.text(),
        );
    } catch (err) {
      console.error("Cloudinary delete failed:", err);
    }
  }
}
