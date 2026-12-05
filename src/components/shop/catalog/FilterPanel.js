"use client";

import Form from "next/form";
import { useEffect, useState } from "react";
import Icon from "@/components/ui/Icon";

export const FILTER_FORM = "catalog-filters";

// The filter form. Each change applies at once (number boxes on Enter or when
// leaving the box). A sidebar on large screens; a drawer behind a "Filters"
// button on phones and tablets.
export default function FilterPanel({ action, activeCount, children }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="lg:hidden w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border border-primary text-primary font-label text-label-lg"
      >
        <Icon name="tune" className="text-title-lg" />
        Filters{activeCount > 0 ? ` (${activeCount})` : ""}
      </button>
      {open && (
        <button
          type="button"
          aria-label="Close filters"
          onClick={() => setOpen(false)}
          className="lg:hidden fixed inset-0 z-40 bg-on-surface/40"
        />
      )}
      <aside
        aria-label="Product filters"
        className={`${open ? "fixed" : "hidden"} lg:static lg:block inset-y-0 left-0 z-50 w-80 max-w-[85vw] lg:w-auto lg:max-w-none overflow-y-auto bg-surface-container-low lg:border border-outline-variant lg:rounded-md p-gutter-lg`}
      >
        <div className="lg:hidden flex items-center justify-between mb-gutter-md">
          <h2 className="font-headline text-headline-md text-primary">
            Filters
          </h2>
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setOpen(false)}
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-surface-container-high"
          >
            <Icon name="close" className="text-title-lg" />
          </button>
        </div>
        <Form
          id={FILTER_FORM}
          action={action}
          onChange={(e) => {
            if (e.target.type !== "number") e.currentTarget.requestSubmit();
          }}
          className="flex flex-col gap-gutter-lg"
        >
          {children}
        </Form>
      </aside>
    </>
  );
}
