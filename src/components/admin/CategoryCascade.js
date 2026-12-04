"use client";

import { useState } from "react";

const LEVELS = [
  { label: "Category", all: "All categories" },
  { label: "Subcategory", all: "All subcategories" },
  { label: "Type", all: "All types" },
];

// Three linked selects (level 1 → 2 → 3). Each lists only the children of the
// choice before it. The deepest choice is submitted as `name`.
// `categories`: [{ id, name, level, ancestors }] in tree order.
export default function CategoryCascade({
  categories,
  name,
  defaultValue,
  className,
}) {
  const start = categories.find((c) => c.id === defaultValue);
  const [path, setPath] = useState(start ? [...start.ancestors, start.id] : []);

  const parentOf = (c) => c.ancestors.at(-1) ?? null;
  const choose = (level, id) =>
    setPath((p) => (id ? [...p.slice(0, level), id] : p.slice(0, level)));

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
            className={`${className} max-w-56 disabled:opacity-50`}
          >
            <option value="">{lv.all}</option>
            {options.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        );
      })}
    </>
  );
}
