"use client";

import { useState } from "react";
import Icon from "@/components/ui/Icon";
import {
  addToCompare,
  MAX_COMPARE,
  removeFromCompare,
  replaceCompare,
  useCompareList,
} from "@/lib/compare-store";

// Adds a product to the compare tray or takes it out. `item` is
// { id, slug, title, image, categoryId, categoryName }.
export default function CompareButton({ item, className = "" }) {
  const list = useCompareList();
  const [note, setNote] = useState("");
  const inList = list.some((x) => x.id === item.id);

  function toggle() {
    setNote("");
    if (inList) return removeFromCompare(item.id);
    const result = addToCompare(item);
    if (result === "full") {
      setNote(`Compare holds ${MAX_COMPARE} products. Remove one first.`);
    } else if (result === "other-category") {
      const replace = window.confirm(
        `Products can only be compared within one category. Your compare list has ${list[0].categoryName}. Start a new comparison with this product?`,
      );
      if (replace) replaceCompare(item);
    }
  }

  return (
    <div className={className}>
      <button
        type="button"
        onClick={toggle}
        aria-pressed={inList}
        aria-label={`Compare ${item.title}`}
        className={`inline-flex items-center gap-1 font-label text-label-sm ${
          inList
            ? "text-secondary"
            : "text-on-surface-variant hover:text-secondary"
        }`}
      >
        <Icon
          name={inList ? "check_box" : "check_box_outline_blank"}
          className="text-title-md"
        />
        Compare
      </button>
      {note && (
        <p role="alert" className="font-body text-body-sm text-error mt-1">
          {note}
        </p>
      )}
    </div>
  );
}
