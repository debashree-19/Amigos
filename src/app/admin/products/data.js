import { toTreeOrder } from "@/lib/category-tree";
import Brand from "@/models/Brand";
import Category from "@/models/Category";

// Every category in tree order, each with the spec fields its products fill in:
// those of the category and every category above it (top level first; a key
// defined lower down replaces the same key from above).
export async function getCategoryOptions() {
  const cats = await Category.find()
    .select("name parent level sortOrder ancestors isActive specFields")
    .lean();
  const byId = new Map(cats.map((c) => [String(c._id), c]));

  return toTreeOrder(cats).map((c) => {
    const fields = new Map();
    for (const id of [...c.ancestors.map(String), String(c._id)]) {
      for (const f of byId.get(id)?.specFields ?? []) {
        fields.delete(f.key);
        fields.set(f.key, {
          key: f.key,
          label: f.label,
          unit: f.unit ?? "",
          type: f.type,
        });
      }
    }
    return {
      id: String(c._id),
      name: c.name,
      level: c.level,
      isActive: c.isActive,
      ancestors: c.ancestors.map(String),
      specFields: [...fields.values()],
    };
  });
}

export async function getBrandOptions() {
  const brands = await Brand.find()
    .sort({ name: 1 })
    .select("name isActive")
    .lean();
  return brands.map((b) => ({
    id: String(b._id),
    name: b.name,
    isActive: b.isActive !== false,
  }));
}
