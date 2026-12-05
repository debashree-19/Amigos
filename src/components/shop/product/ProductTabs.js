"use client";

import { useState } from "react";

// Tabs for the description, specifications and models. Every panel is in the
// page's HTML (hidden ones use the `hidden` attribute), so search engines see all.
export default function ProductTabs({ tabs }) {
  const [active, setActive] = useState(tabs[0]?.id);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div
        role="tablist"
        aria-label="Product information"
        className="flex flex-wrap items-center gap-gutter-sm border-b border-outline-variant pb-gutter-sm"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            id={`tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={t.id === active}
            aria-controls={`panel-${t.id}`}
            onClick={() => setActive(t.id)}
            className={`px-gutter-lg py-gutter-sm rounded font-label text-label-lg ${
              t.id === active
                ? "bg-primary text-on-primary"
                : "bg-surface border border-outline-variant text-on-surface hover:border-secondary"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div
          key={t.id}
          id={`panel-${t.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${t.id}`}
          hidden={t.id !== active}
        >
          {t.content}
        </div>
      ))}
    </div>
  );
}
