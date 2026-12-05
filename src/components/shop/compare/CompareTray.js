"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import Icon from "@/components/ui/Icon";
import {
  clearCompare,
  MAX_COMPARE,
  removeFromCompare,
  useCompareList,
} from "@/lib/compare-store";
import { imageUrl } from "@/lib/image-url";

function Tray() {
  const list = useCompareList();
  const pathname = usePathname();
  if (!list.length || pathname === "/compare") return null;
  const href = `/compare?ids=${list.map((x) => x.id).join(",")}`;

  return (
    <>
      {/* Room at the end of the page so the tray doesn't cover the footer. */}
      <div aria-hidden="true" className="h-24" />
      <aside
        aria-label="Compare products"
        className="fixed bottom-0 inset-x-0 z-30 bg-surface border-t-2 border-secondary shadow-lg"
      >
        <div className="max-w-7xl mx-auto px-page-margin py-gutter-sm flex flex-wrap items-center gap-gutter-md">
          <p className="font-label text-label-lg text-primary">
            Compare {list[0].categoryName}{" "}
            <span className="text-on-surface-variant tabular-nums">
              ({list.length}/{MAX_COMPARE})
            </span>
          </p>
          <ul className="flex items-center gap-gutter-sm flex-1 min-w-0 overflow-x-auto">
            {list.map((x) => (
              <li
                key={x.id}
                className="relative shrink-0 w-14 h-14 rounded border border-outline-variant bg-surface-container-low flex items-center justify-center"
                title={x.title}
              >
                {x.image ? (
                  // biome-ignore lint/performance/noImgElement: Cloudinary-resized thumbnail
                  <img
                    src={imageUrl(x.image, 80)}
                    alt={x.title}
                    className="max-w-full max-h-full object-contain"
                  />
                ) : (
                  <Icon name="image" className="text-title-lg text-outline" />
                )}
                <button
                  type="button"
                  onClick={() => removeFromCompare(x.id)}
                  aria-label={`Remove ${x.title} from compare`}
                  className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-on-surface text-surface flex items-center justify-center"
                >
                  <Icon name="close" className="text-label-sm" />
                </button>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={clearCompare}
              className="font-label text-label-lg text-on-surface-variant hover:text-secondary"
            >
              Clear
            </button>
            {list.length > 1 ? (
              <Link
                href={href}
                className="px-gutter-lg py-gutter-sm rounded bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90"
              >
                Compare now
              </Link>
            ) : (
              <span className="px-gutter-lg py-gutter-sm rounded bg-surface-container-high text-on-surface-variant font-label text-label-lg">
                Add one more to compare
              </span>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}

// Fixed to the bottom of every store page while the compare list has products.
// The current path is request data, so it is read inside <Suspense>.
export default function CompareTray() {
  return (
    <Suspense fallback={null}>
      <Tray />
    </Suspense>
  );
}
