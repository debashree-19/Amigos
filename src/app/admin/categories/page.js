import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import AdminLoading from "@/app/admin/loading";
import RowAction from "@/components/admin/RowAction";
import {
  Badge,
  Card,
  PageHeader,
  PrimaryLink,
  Switch,
  table,
} from "@/components/admin/ui";
import Icon from "@/components/ui/Icon";
import { requireAdmin } from "@/lib/auth-guards";
import { toTreeOrder } from "@/lib/category-tree";
import { connectDB } from "@/lib/db";
import { imageUrl } from "@/lib/image-url";
import Category from "@/models/Category";
import Product from "@/models/Product";
import { deleteCategory, toggleCategoryActive } from "./actions";

export const metadata = { title: "Categories" };

// The heading renders at once; the table reads the session and database, so it
// streams in behind a fallback (keeps client navigations instant).
export default function CategoriesPage({ searchParams }) {
  return (
    <>
      <PageHeader
        title="Category List"
        crumbs={[{ label: "Categories" }]}
        action={
          <PrimaryLink href="/admin/categories/new">Add Category</PrimaryLink>
        }
      />
      <Suspense fallback={<AdminLoading />}>
        <CategoryTable searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function CategoryTable({ searchParams }) {
  await requireAdmin("/admin/categories");
  const q = String((await searchParams).q ?? "")
    .trim()
    .toLowerCase();

  await connectDB();
  const [categories, counts] = await Promise.all([
    Category.find()
      .select("name path parent level sortOrder isActive image")
      .lean(),
    // Products in each category, including everything below it.
    Product.aggregate([
      { $unwind: "$categoryTrail" },
      { $group: { _id: "$categoryTrail", n: { $sum: 1 } } },
    ]),
  ]);
  const countOf = new Map(counts.map((c) => [String(c._id), c.n]));
  const rows = toTreeOrder(categories).filter(
    (c) => !q || c.name.toLowerCase().includes(q) || c.path.includes(q),
  );

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md p-gutter-md">
        <Form action="/admin/categories" className="relative w-full sm:w-80">
          <Icon
            name="search"
            className="absolute left-gutter-sm top-1/2 -translate-y-1/2 text-on-surface-variant text-title-lg"
          />
          <input
            name="q"
            defaultValue={q}
            placeholder="Search categories"
            aria-label="Search categories"
            className="w-full rounded border border-outline-variant bg-surface pl-gutter-xl pr-gutter-md py-gutter-sm font-body text-body-md outline-none focus:border-secondary"
          />
        </Form>
        <p className="font-body text-body-sm text-on-surface-variant">
          {rows.length} of {categories.length} categories. Hidden categories
          hide everything below them in the store.
        </p>
      </div>
      <div className={table.wrap}>
        <table className={table.table}>
          <thead className={table.thead}>
            <tr>
              <th className={table.th}>Image</th>
              <th className={table.th}>Category Name</th>
              <th className={table.th}>Products</th>
              <th className={table.th}>Sort</th>
              <th className={table.th}>Visible</th>
              <th className={`${table.th} text-right`}>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => {
              const id = String(c._id);
              return (
                <tr key={id} className={table.tr}>
                  <td className={table.td}>
                    {c.image?.url ? (
                      // biome-ignore lint/performance/noImgElement: Cloudinary-resized thumbnail
                      <img
                        src={imageUrl(c.image.url, 80)}
                        alt=""
                        className="w-12 h-12 rounded object-contain bg-surface-container-low border border-outline-variant"
                      />
                    ) : (
                      <span className="w-12 h-12 rounded bg-surface-container flex items-center justify-center text-outline">
                        <Icon name="image" className="text-title-lg" />
                      </span>
                    )}
                  </td>
                  <td className={table.td}>
                    <div
                      className="flex items-center gap-gutter-sm"
                      style={{
                        paddingLeft: q ? 0 : `${(c.level - 1) * 1.75}rem`,
                      }}
                    >
                      {c.level > 1 && !q && (
                        <Icon
                          name="subdirectory_arrow_right"
                          className="text-outline text-title-md"
                        />
                      )}
                      <div className="min-w-0">
                        <Link
                          href={`/admin/categories/${id}/edit`}
                          className={`hover:text-secondary ${c.level === 1 ? "font-title text-title-md" : ""}`}
                        >
                          {c.name}
                        </Link>
                        {q && (
                          <p className="font-mono text-label-sm text-on-surface-variant">
                            {c.path}
                          </p>
                        )}
                      </div>
                      <Badge>L{c.level}</Badge>
                    </div>
                  </td>
                  <td className={table.td}>{countOf.get(id) ?? 0}</td>
                  <td className={table.td}>{c.sortOrder}</td>
                  <td className={table.td}>
                    <RowAction
                      action={toggleCategoryActive.bind(null, id)}
                      label={c.isActive ? `Hide ${c.name}` : `Show ${c.name}`}
                    >
                      <Switch on={c.isActive} />
                    </RowAction>
                  </td>
                  <td className={`${table.td} text-right`}>
                    <div className="inline-flex items-start gap-gutter-xs">
                      <Link
                        href={`/admin/categories/${id}/edit`}
                        aria-label={`Edit ${c.name}`}
                        title="Edit"
                        className="w-9 h-9 rounded-full flex items-center justify-center text-primary hover:bg-primary-container"
                      >
                        <Icon name="edit" className="text-title-lg" />
                      </Link>
                      <RowAction
                        action={deleteCategory.bind(null, id)}
                        confirm={`Delete "${c.name}"? This cannot be undone.`}
                        label={`Delete ${c.name}`}
                        className="w-9 h-9 rounded-full flex items-center justify-center text-error hover:bg-error/10"
                      >
                        <Icon name="delete" className="text-title-lg" />
                      </RowAction>
                    </div>
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-gutter-md py-gutter-xl text-center text-on-surface-variant"
                >
                  No categories found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
