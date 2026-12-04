import Link from "next/link";
import { Suspense } from "react";
import AdminLoading from "@/app/admin/loading";
import RowAction from "@/components/admin/RowAction";
import {
  Card,
  PageHeader,
  PrimaryLink,
  Switch,
  table,
} from "@/components/admin/ui";
import Icon from "@/components/ui/Icon";
import { requireAdmin } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import { imageUrl } from "@/lib/image-url";
import Brand from "@/models/Brand";
import Product from "@/models/Product";
import { deleteBrand, toggleBrandActive } from "./actions";

export const metadata = { title: "Brands" };

export default function BrandsPage() {
  return (
    <>
      <PageHeader
        title="Brand List"
        crumbs={[{ label: "Brands" }]}
        action={<PrimaryLink href="/admin/brands/new">Add Brand</PrimaryLink>}
      />
      <Suspense fallback={<AdminLoading />}>
        <BrandTable />
      </Suspense>
    </>
  );
}

async function BrandTable() {
  await requireAdmin("/admin/brands");
  await connectDB();
  const [brands, counts] = await Promise.all([
    Brand.find().sort({ name: 1 }).lean(),
    Product.aggregate([{ $group: { _id: "$brand", n: { $sum: 1 } } }]),
  ]);
  const countOf = new Map(counts.map((c) => [String(c._id), c.n]));

  return (
    <Card className="overflow-hidden">
      <p className="p-gutter-md font-body text-body-sm text-on-surface-variant">
        {brands.length} {brands.length === 1 ? "brand" : "brands"}. A brand that
        is switched off hides its products from the store.
      </p>
      <div className={table.wrap}>
        <table className={table.table}>
          <thead className={table.thead}>
            <tr>
              <th className={table.th}>Logo</th>
              <th className={table.th}>Brand Name</th>
              <th className={table.th}>Slug</th>
              <th className={table.th}>Products</th>
              <th className={table.th}>Active</th>
              <th className={`${table.th} text-right`}>Action</th>
            </tr>
          </thead>
          <tbody>
            {brands.map((b) => {
              const id = String(b._id);
              const active = b.isActive !== false;
              return (
                <tr key={id} className={table.tr}>
                  <td className={table.td}>
                    {b.logo?.url ? (
                      // biome-ignore lint/performance/noImgElement: Cloudinary-resized thumbnail
                      <img
                        src={imageUrl(b.logo.url, 160)}
                        alt=""
                        className="w-20 h-12 rounded object-contain bg-surface-container-low border border-outline-variant"
                      />
                    ) : (
                      <span className="w-20 h-12 rounded bg-surface-container flex items-center justify-center text-outline">
                        <Icon name="image" className="text-title-lg" />
                      </span>
                    )}
                  </td>
                  <td className={table.td}>
                    <Link
                      href={`/admin/brands/${id}/edit`}
                      className="hover:text-secondary font-title text-title-md"
                    >
                      {b.name}
                    </Link>
                  </td>
                  <td className={`${table.td} font-mono text-label-sm`}>
                    {b.slug}
                  </td>
                  <td className={table.td}>
                    <Link
                      href={`/admin/products?brand=${id}`}
                      className="hover:text-secondary"
                    >
                      {countOf.get(id) ?? 0}
                    </Link>
                  </td>
                  <td className={table.td}>
                    <RowAction
                      action={toggleBrandActive.bind(null, id)}
                      label={
                        active ? `Switch off ${b.name}` : `Switch on ${b.name}`
                      }
                    >
                      <Switch on={active} />
                    </RowAction>
                  </td>
                  <td className={`${table.td} text-right`}>
                    <div className="inline-flex items-start gap-gutter-xs">
                      <Link
                        href={`/admin/brands/${id}/edit`}
                        aria-label={`Edit ${b.name}`}
                        title="Edit"
                        className="w-9 h-9 rounded-full flex items-center justify-center text-primary hover:bg-primary-container"
                      >
                        <Icon name="edit" className="text-title-lg" />
                      </Link>
                      <RowAction
                        action={deleteBrand.bind(null, id)}
                        confirm={`Delete "${b.name}"? This cannot be undone.`}
                        label={`Delete ${b.name}`}
                        className="w-9 h-9 rounded-full flex items-center justify-center text-error hover:bg-error/10"
                      >
                        <Icon name="delete" className="text-title-lg" />
                      </RowAction>
                    </div>
                  </td>
                </tr>
              );
            })}
            {brands.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-gutter-md py-gutter-xl text-center text-on-surface-variant"
                >
                  No brands yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
