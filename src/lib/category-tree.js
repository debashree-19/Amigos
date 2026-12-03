// Orders a flat list of categories as a tree (parent, then its children,
// depth-first), each sibling group sorted by sortOrder then name.
export function toTreeOrder(categories) {
  const byParent = new Map();
  for (const c of categories) {
    const key = c.parent ? String(c.parent) : "";
    if (!byParent.has(key)) byParent.set(key, []);
    byParent.get(key).push(c);
  }
  for (const list of byParent.values()) {
    list.sort(
      (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name),
    );
  }
  const out = [];
  const walk = (key) => {
    for (const c of byParent.get(key) ?? []) {
      out.push(c);
      walk(String(c._id));
    }
  };
  walk("");
  return out;
}
