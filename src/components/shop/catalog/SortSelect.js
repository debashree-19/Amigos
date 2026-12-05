"use client";

import { FILTER_FORM } from "./FilterPanel";

// Part of the filter form (via the form attribute); changing it reloads the list.
export default function SortSelect({ value, options }) {
  return (
    <div className="flex items-center gap-gutter-sm">
      <label
        htmlFor="sort-select"
        className="font-body text-body-sm text-on-surface-variant"
      >
        Sort By
      </label>
      <select
        key={value}
        id="sort-select"
        name="sort"
        form={FILTER_FORM}
        defaultValue={value}
        onChange={() => document.getElementById(FILTER_FORM)?.requestSubmit()}
        className="rounded border border-primary bg-surface px-gutter-md py-gutter-xs font-label text-label-lg text-on-surface outline-none focus:border-secondary"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
