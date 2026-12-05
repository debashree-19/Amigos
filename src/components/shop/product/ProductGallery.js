"use client";

import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { imageUrl } from "@/lib/image-url";

// Main photo with thumbnails underneath; a thumbnail shows its photo above.
export default function ProductGallery({ images, title }) {
  const [current, setCurrent] = useState(0);
  const main = images[current];

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="relative rounded-lg border-2 border-outline-variant bg-surface-container-low p-gutter-lg flex items-center justify-center h-80 sm:h-96 overflow-hidden">
        {main ? (
          // biome-ignore lint/performance/noImgElement: Cloudinary-resized image
          <img
            src={imageUrl(main.url, 800)}
            alt={main.alt || title}
            className="max-h-full max-w-full object-contain"
          />
        ) : (
          <Icon name="image" className="text-display-lg text-outline" />
        )}
      </div>
      {images.length > 1 && (
        <ul className="grid grid-cols-4 sm:grid-cols-5 gap-gutter-sm">
          {images.map((img, i) => (
            <li key={img.url}>
              <button
                type="button"
                onClick={() => setCurrent(i)}
                aria-label={`Show photo ${i + 1} of ${images.length}`}
                aria-current={i === current}
                className={`w-full h-20 rounded bg-surface-container-low p-gutter-xs flex items-center justify-center overflow-hidden ${
                  i === current
                    ? "border-2 border-secondary"
                    : "border border-outline-variant hover:border-secondary"
                }`}
              >
                {/* biome-ignore lint/performance/noImgElement: Cloudinary-resized thumbnail */}
                <img
                  src={imageUrl(img.url, 160)}
                  alt=""
                  className="max-h-full max-w-full object-contain"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
