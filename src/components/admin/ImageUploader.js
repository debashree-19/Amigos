"use client";

import { useRef, useState } from "react";
import { getUploadSignature } from "@/app/admin/upload-actions";
import Icon from "@/components/ui/Icon";
import { imageUrl } from "@/lib/image-url";

const MAX_BYTES = 10 * 1024 * 1024; // Cloudinary free plan limit per image
const ACCEPT = "image/jpeg,image/png,image/webp,image/avif";

// Uploads one image straight from the browser to Cloudinary (signed by the
// server) and keeps { url, publicId } as JSON in a hidden input named `name`.
export default function ImageUploader({
  name,
  folder,
  label = "Image",
  defaultValue = null,
  error,
}) {
  const [image, setImage] = useState(defaultValue);
  const [busy, setBusy] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const input = useRef(null);

  async function upload(file) {
    setUploadError("");
    if (!ACCEPT.split(",").includes(file.type)) {
      setUploadError("Use a JPG, PNG, WebP or AVIF image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setUploadError("Image is larger than 10 MB.");
      return;
    }
    setBusy(true);
    try {
      const { uploadUrl, ...params } = await getUploadSignature(folder);
      const body = new FormData();
      body.append("file", file);
      for (const [k, v] of Object.entries(params)) body.append(k, v);
      const res = await fetch(uploadUrl, { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message ?? "Upload failed");
      setImage({ url: data.secure_url, publicId: data.public_id });
    } catch (err) {
      setUploadError(err.message || "Upload failed. Please try again.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  const shownError = uploadError || error;

  return (
    <div className="flex flex-col gap-gutter-xs">
      <span className="font-label text-label-lg text-on-surface">{label}</span>
      <input
        type="hidden"
        name={name}
        value={image ? JSON.stringify(image) : ""}
      />
      <div className="flex flex-wrap items-start gap-gutter-md">
        {image && (
          <div className="relative w-40 h-40 rounded-md border border-outline-variant bg-surface-container-low overflow-hidden">
            {/* biome-ignore lint/performance/noImgElement: Cloudinary already resizes; next/image needs remotePatterns (Phase 7) */}
            <img
              src={imageUrl(image.url, 400)}
              alt=""
              className="w-full h-full object-contain"
            />
            <button
              type="button"
              onClick={() => setImage(null)}
              aria-label="Remove image"
              className="absolute top-1 right-1 w-8 h-8 rounded-full bg-surface/90 border border-outline-variant flex items-center justify-center text-error hover:bg-surface"
            >
              <Icon name="delete" className="text-title-md" />
            </button>
          </div>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={() => input.current?.click()}
          className={`w-40 h-40 rounded-md border-2 border-dashed flex flex-col items-center justify-center gap-gutter-xs text-on-surface-variant hover:border-secondary hover:text-secondary transition-colors disabled:cursor-wait ${
            shownError ? "border-error" : "border-outline-variant"
          }`}
        >
          <Icon
            name={busy ? "progress_activity" : "add_photo_alternate"}
            className={`text-headline-lg ${busy ? "animate-spin" : ""}`}
          />
          <span className="font-label text-label-lg">
            {busy ? "Uploading…" : image ? "Replace image" : "Image Upload"}
          </span>
        </button>
        <input
          ref={input}
          type="file"
          accept={ACCEPT}
          className="hidden"
          onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
        />
      </div>
      {shownError ? (
        <p role="alert" className="font-body text-body-sm text-error">
          {shownError}
        </p>
      ) : (
        <p className="font-body text-body-sm text-on-surface-variant">
          JPG, PNG, WebP or AVIF, up to 10 MB. Large images are reduced to 2000
          px.
        </p>
      )}
    </div>
  );
}
