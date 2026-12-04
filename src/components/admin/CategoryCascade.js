"use client";

import { useState } from "react";

const LEVELS = [
  { label: "Category", all: "All categories", choose: "Choose a category" },
  {
    label: "Subcategory",
    all: "All subcategories",
    choose: "Choose a subcategory",
  },
  { label: "Type", all: "All types", choose: "Choose a type" },
];

// Three linked selects (level 1 → 2 → 3). Each lists only the children of the
// choice before it. The deepest choice is submitted as `name`.
// `categories`: [{ id, name, level, ancestors, isActive? }] in tree order.
// `picking`: in a form that sets a product's category (not a filter);
// `onChange(id)` gets the deepest choice.
export default function CategoryCascade({
  categories,
  name,
  defaultValue,
  className,
  picking = false,
  onChange,
}) {
  const start = categories.find((c) => c.id === defaultValue);
  const [path, setPath] = useState(start ? [...start.ancestors, start.id] : []);

  const parentOf = (c) => c.ancestors.at(-1) ?? null;
  const choose = (level, id) => {
    const next = id ? [...path.slice(0, level), id] : path.slice(0, level);
    setPath(next);
    onChange?.(next.at(-1) ?? "");
  };

  return (
    <>
      <input type="hidden" name={name} value={path.at(-1) ?? ""} />
      {LEVELS.map((lv, i) => {
        const parent = i === 0 ? null : path[i - 1];
        const options =
          i === 0 || parent
            ? categories.filter(
                (c) => c.level === i + 1 && parentOf(c) === parent,
              )
            : [];
        return (
          <select
            key={lv.label}
            aria-label={lv.label}
            value={path[i] ?? ""}
            onChange={(e) => choose(i, e.target.value)}
            disabled={i > 0 && options.length === 0}
            className={`${className} disabled:opacity-50`}
          >
            <option value="">{picking ? lv.choose : lv.all}</option>
            {options.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.isActive === false ? " (hidden)" : ""}
              </option>
            ))}
          </select>
        );
      })}
    </>
  );
}
