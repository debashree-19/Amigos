"use client";

import { useState } from "react";
import Icon from "@/components/ui/Icon";

// A table row with an arrow button that shows `details` in a full-width row
// underneath. `children` are the row's other cells; `colSpan` is how many.
export default function ExpandableRow({
  label,
  colSpan,
  details,
  className,
  children,
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <tr className={className}>
        <td className="pl-gutter-md py-gutter-sm align-middle">
          <button
            type="button"
            aria-expanded={open}
            aria-label={`${open ? "Hide" : "Show"} items of ${label}`}
            onClick={() => setOpen((o) => !o)}
            className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface hover:bg-outline-variant"
          >
            <Icon
              name={open ? "expand_less" : "expand_more"}
              className="text-title-lg"
            />
          </button>
        </td>
        {children}
      </tr>
      {open && (
        <tr className="bg-surface-container-low">
          <td />
          <td colSpan={colSpan} className="pb-gutter-sm">
            {details}
          </td>
        </tr>
      )}
    </>
  );
}
