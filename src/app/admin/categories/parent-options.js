import { toTreeOrder } from "@/lib/category-tree";
import Category from "@/models/Category";

// Categories a category can be placed under: first and second level only
// (the tree is three levels deep), never the category itself or anything below it.
export async function getParentOptions(excludeId) {
  const cats = await Category.find({ level: { $lte: 2 } })
    .select("name parent level sortOrder ancestors")
    .lean();
  return toTreeOrder(cats)
    .filter(
      (c) =>
        !excludeId ||
        (String(c._id) !== excludeId &&
          !c.ancestors.some((a) => String(a) === excludeId)),
    )
    .map((c) => ({ id: String(c._id), name: c.name, level: c.level }));
}
