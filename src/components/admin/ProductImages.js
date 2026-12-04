"use client";

import { useRef, useState } from "react";
import Icon from "@/components/ui/Icon";
import { imageUrl } from "@/lib/image-url";
import { IMAGE_ACCEPT, uploadImage } from "./upload-image";

const MAX_IMAGES = 12;

// Product gallery: upload several images, reorder them (the first is the main
// image), set alt text, remove. `images` / `onChange` are owned by the form.
export default function ProductImages({ images, onChange, error }) {
  const [busy, setBusy] = useState(0);
  const [uploadError, setUploadError] = useState("");
  const input = useRef(null);

  async function upload(files) {
    setUploadError("");
    const room = MAX_IMAGES - images.length;
    const list = [...files].slice(0, room);
    if (files.length > room)
      setUploadError(`Only ${MAX_IMAGES} images per product.`);
    let next = images;
    for (const file of list) {
      setBusy((n) => n + 1);
      try {
        next = [...next, { ...(await uploadImage(file, "products")), alt: "" }];
        onChange(next);
      } catch (err) {
        setUploadError(`${file.name}: ${err.message}`);
      } finally {
        setBusy((n) => n - 1);
      }
    }
    if (input.current) input.current.value = "";
  }

  const move = (i, by) => {
    const next = [...images];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    onChange(next);
  };
  const shownError = uploadError || error;

  return (
    <div className="flex flex-col gap-gutter-sm">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-gutter-md">
        {images.map((img, i) => (
          <div
            key={img.publicId}
            className="flex flex-col gap-gutter-xs rounded-md border border-outline-variant p-gutter-xs bg-surface"
          >
            <div className="relative aspect-square rounded bg-surface-container-low overflow-hidden">
              {/* biome-ignore lint/performance/noImgElement: Cloudinary already resizes */}
              <img
                src={imageUrl(img.url, 400)}
                alt=""
                className="w-full h-full object-contain"
              />
              {i === 0 && (
                <span className="absolute top-1 left-1 px-gutter-xs rounded bg-primary text-on-primary font-label text-label-sm">
                  Main
                </span>
              )}
            </div>
            <input
              value={img.alt ?? ""}
              onChange={(e) =>
                onChange(
                  images.map((x, j) =>
                    j === i ? { ...x, alt: e.target.value } : x,
                  ),
                )
              }
              placeholder="Alt text (optional)"
              aria-label={`Alt text for image ${i + 1}`}
              maxLength={200}
              className="w-full rounded border border-outline-variant px-gutter-sm py-1 font-body text-body-sm outline-none focus:border-secondary"
            />
            <div className="flex justify-between">
              <div>
                <button
                  type="button"
                  aria-label="Move earlier"
                  disabled={i === 0}
                  onClick={() => move(i, -1)}
                  className="w-8 h-8 rounded-full hover:bg-surface-container disabled:opacity-30"
                >
                  <Icon name="arrow_back" className="text-title-md" />
                </button>
                <button
                  type="button"
                  aria-label="Move later"
                  disabled={i === images.length - 1}
                  onClick={() => move(i, 1)}
                  className="w-8 h-8 rounded-full hover:bg-surface-container disabled:opacity-30"
                >
                  <Icon name="arrow_forward" className="text-title-md" />
                </button>
              </div>
              <button
                type="button"
                aria-label={`Remove image ${i + 1}`}
                onClick={() => onChange(images.filter((_, j) => j !== i))}
                className="w-8 h-8 rounded-full text-error hover:bg-error/10"
              >
                <Icon name="delete" className="text-title-md" />
              </button>
            </div>
          </div>
        ))}
        {images.length < MAX_IMAGES && (
          <button
            type="button"
            disabled={busy > 0}
            onClick={() => input.current?.click()}
            className={`aspect-square rounded-md border-2 border-dashed flex flex-col items-center justify-center gap-gutter-xs text-on-surface-variant hover:border-secondary hover:text-secondary transition-colors disabled:cursor-wait ${
              shownError ? "border-error" : "border-outline-variant"
            }`}
          >
            <Icon
              name={busy ? "progress_activity" : "add_photo_alternate"}
              className={`text-headline-lg ${busy ? "animate-spin" : ""}`}
            />
            <span className="font-label text-label-lg">
              {busy ? "Uploading…" : "Image Upload"}
            </span>
          </button>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept={IMAGE_ACCEPT}
        multiple
        className="hidden"
        onChange={(e) => e.target.files?.length && upload(e.target.files)}
      />
      {shownError ? (
        <p role="alert" className="font-body text-body-sm text-error">
          {shownError}
        </p>
      ) : (
        <p className="font-body text-body-sm text-on-surface-variant">
          Up to {MAX_IMAGES} images, JPG, PNG, WebP or AVIF, 10 MB each. The
          first image is the main one. Removed images are deleted when you save.
        </p>
      )}
    </div>
  );
}
