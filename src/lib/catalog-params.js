// Filters live in the web address so filtered pages can be shared and the Back
// button works:  ?q=…&brand=rigol&brand=owon&min=5000&max=90000&stock=1
//                &sort=price-asc&page=2&spec_bandwidth=100
// Prices in the address are whole rupees; listProducts works in paise.

export const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "relevance", label: "Best match", searchOnly: true },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "newest", label: "Newest" },
];

const list = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
const first = (v) => (Array.isArray(v) ? v[0] : v) ?? "";
const rupees = (v) => {
  const n = Number.parseInt(first(v), 10);
  return Number.isFinite(n) && n >= 0 ? n : null;
};

export function parseCatalogParams(sp, { categoryId = null } = {}) {
  const q = first(sp.q).trim().slice(0, 100);
  const sort = first(sp.sort);
  const min = rupees(sp.min);
  const max = rupees(sp.max);
  const specs = {};
  for (const [k, v] of Object.entries(sp)) {
    if (k.startsWith("spec_") && k.length > 5)
      specs[k.slice(5)] = list(v).map(String).slice(0, 20);
  }
  return {
    categoryId,
    q,
    brands: list(sp.brand).map(String).slice(0, 20),
    min: min == null ? null : min * 100,
    max: max == null ? null : max * 100,
    inStock: first(sp.stock) === "1",
    specs,
    sort: SORT_OPTIONS.some((o) => o.value === sort && (!o.searchOnly || q))
      ? sort
      : q
        ? "relevance"
        : "featured",
    page: Math.max(1, Math.min(500, Number.parseInt(first(sp.page), 10) || 1)),
  };
}

// The current filters as URLSearchParams (no page), to build links from.
export function toSearchParams(opts) {
  const p = new URLSearchParams();
  if (opts.q) p.set("q", opts.q);
  for (const b of opts.brands) p.append("brand", b);
  if (opts.min != null) p.set("min", String(opts.min / 100));
  if (opts.max != null) p.set("max", String(opts.max / 100));
  if (opts.inStock) p.set("stock", "1");
  for (const [k, vs] of Object.entries(opts.specs))
    for (const v of vs) p.append(`spec_${k}`, v);
  const defaultSort = opts.q ? "relevance" : "featured";
  if (opts.sort !== defaultSort) p.set("sort", opts.sort);
  return p;
}

export function hrefWith(basePath, params) {
  const s = params.toString();
  return s ? `${basePath}?${s}` : basePath;
}
