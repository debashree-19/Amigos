"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Icon from "@/components/ui/Icon";
import {
  removeFromCompare,
  removeMissingFromCompare,
} from "@/lib/compare-store";
import { imageUrl } from "@/lib/image-url";

const cell = "px-gutter-md py-gutter-sm align-top";

// Products side by side. `columns`: [{ id, slug, title, image }];
// `rows`: [{ label, values: [string per column] }]; `missing`: ids asked for
// that are no longer on sale (taken out of the compare list).
export default function CompareTable({ columns, rows, missing }) {
  const router = useRouter();
  const [highlight, setHighlight] = useState(true);
  const [hideSame, setHideSame] = useState(false);

  useEffect(() => {
    if (missing.length) removeMissingFromCompare(missing);
  }, [missing]);

  const differs = (r) => new Set(r.values).size > 1;
  const shown = hideSame ? rows.filter(differs) : rows;

  function remove(id) {
    removeFromCompare(id);
    const rest = columns.filter((c) => c.id !== id).map((c) => c.id);
    router.replace(rest.length ? `/compare?ids=${rest.join(",")}` : "/compare");
  }

  return (
    <div className="flex flex-col gap-gutter-md">
      <div className="flex flex-wrap items-center gap-gutter-lg font-body text-body-md">
        <label className="flex items-center gap-gutter-sm cursor-pointer">
          <input
            type="checkbox"
            checked={highlight}
            onChange={(e) => setHighlight(e.target.checked)}
            className="w-4 h-4 accent-secondary"
          />
          Highlight differences
        </label>
        <label className="flex items-center gap-gutter-sm cursor-pointer">
          <input
            type="checkbox"
            checked={hideSame}
            onChange={(e) => setHideSame(e.target.checked)}
            className="w-4 h-4 accent-secondary"
          />
          Hide identical rows
        </label>
      </div>

      <div className="overflow-x-auto rounded-md border border-outline-variant bg-surface">
        <table className="w-full border-collapse text-left font-body text-body-md">
          <thead>
            <tr className="border-b border-outline-variant">
              <th className={`${cell} sticky left-0 bg-surface w-40 min-w-32`}>
                <span className="sr-only">Detail</span>
              </th>
              {columns.map((c) => (
                <th key={c.id} className={`${cell} min-w-52 font-normal`}>
                  <div className="relative flex flex-col gap-gutter-sm">
                    <button
                      type="button"
                      onClick={() => remove(c.id)}
                      aria-label={`Remove ${c.title} from compare`}
                      className="absolute top-0 right-0 w-8 h-8 rounded-full bg-surface flex items-center justify-center text-on-surface-variant hover:text-error"
                    >
                      <Icon name="close" className="text-title-lg" />
                    </button>
                    <Link
                      href={`/products/${c.slug}`}
                      className="h-36 rounded-sm bg-surface-container-low flex items-center justify-center p-gutter-xs"
                    >
                      {c.image ? (
                        // biome-ignore lint/performance/noImgElement: Cloudinary-resized image
                        <img
                          src={imageUrl(c.image, 400)}
                          alt=""
                          className="max-h-full max-w-full object-contain"
                        />
                      ) : (
                        <Icon
                          name="image"
                          className="text-display-lg text-outline"
                        />
                      )}
                    </Link>
                    <Link
                      href={`/products/${c.slug}`}
                      className="font-title text-title-md text-on-surface hover:text-secondary"
                    >
                      {c.title}
                    </Link>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => {
              const mark = highlight && differs(r);
              return (
                <tr
                  key={r.label}
                  className={`border-b border-outline-variant last:border-0 ${mark ? "bg-secondary-container" : ""}`}
                >
                  <th
                    scope="row"
                    className={`${cell} sticky left-0 font-label text-label-lg text-primary ${mark ? "bg-secondary-container" : "bg-surface"}`}
                  >
                    {r.label}
                  </th>
                  {r.values.map((v, i) => (
                    <td
                      key={columns[i].id}
                      className={`${cell} text-on-surface`}
                    >
                      {v}
                    </td>
                  ))}
                </tr>
              );
            })}
            {shown.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length + 1}
                  className={`${cell} text-center text-on-surface-variant`}
                >
                  These products are the same in every detail shown.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
