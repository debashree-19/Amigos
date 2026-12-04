"use client";

import { useState } from "react";
import Icon from "@/components/ui/Icon";

// Checklist with a filter box, for picking several items out of many.
// options: [{ id, label, level? }]; `selected` is an array of ids.
export default function PickList({ label, options, selected, onChange }) {
  const [filter, setFilter] = useState("");
  const chosen = new Set(selected);
  const q = filter.trim().toLowerCase();
  const shown = q
    ? options.filter((o) => o.label.toLowerCase().includes(q))
    : options;
  const toggle = (id) =>
    onChange(
      chosen.has(id) ? selected.filter((x) => x !== id) : [...selected, id],
    );

  return (
    <div className="flex flex-col gap-gutter-xs">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="relative w-full sm:w-72">
          <Icon
            name="search"
            className="absolute left-gutter-sm top-1/2 -translate-y-1/2 text-on-surface-variant text-title-lg"
          />
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder={`Find ${label}`}
            aria-label={`Find ${label}`}
            className="w-full rounded border border-outline-variant bg-surface pl-gutter-xl pr-gutter-md py-gutter-xs font-body text-body-md outline-none focus:border-secondary"
          />
        </div>
        <span className="font-body text-body-sm text-on-surface-variant">
          {selected.length} selected
          {selected.length > 0 && (
            <button
              type="button"
              onClick={() => onChange([])}
              className="ml-gutter-sm font-label text-label-lg text-primary hover:text-secondary"
            >
              Clear
            </button>
          )}
        </span>
      </div>
      <ul className="max-h-72 overflow-y-auto rounded border border-outline-variant bg-surface divide-y divide-outline-variant">
        {shown.map((o) => (
          <li key={o.id}>
            <label
              className="flex items-center gap-gutter-sm px-gutter-sm py-1.5 cursor-pointer hover:bg-surface-container-low font-body text-body-md"
              style={{
                paddingLeft: q
                  ? undefined
                  : `${0.5 + ((o.level ?? 1) - 1) * 1.5}rem`,
              }}
            >
              <input
                type="checkbox"
                checked={chosen.has(o.id)}
                onChange={() => toggle(o.id)}
                className="w-4 h-4 accent-primary"
              />
              {o.label}
            </label>
          </li>
        ))}
        {shown.length === 0 && (
          <li className="px-gutter-sm py-gutter-sm font-body text-body-sm text-on-surface-variant">
            Nothing matches “{filter}”.
          </li>
        )}
      </ul>
    </div>
  );
}
