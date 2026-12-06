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
import HomeBanner from "@/models/HomeBanner";
import { deleteBanner, toggleBannerActive } from "./actions";

export const metadata = { title: "Home Banners" };

export default function BannersPage() {
  return (
    <>
      <PageHeader
        title="Home Banners"
        crumbs={[{ label: "Home Banners" }]}
        action={<PrimaryLink href="/admin/banners/new">Add Slide</PrimaryLink>}
      />
      <Suspense fallback={<AdminLoading />}>
        <BannerTable />
      </Suspense>
    </>
  );
}

async function BannerTable() {
  await requireAdmin("/admin/banners");
  await connectDB();
  const banners = await HomeBanner.find()
    .sort({ sortOrder: 1, createdAt: 1 })
    .lean();

  return (
    <Card className="overflow-hidden">
      <p className="p-gutter-md font-body text-body-sm text-on-surface-variant">
        The slides that are switched on rotate at the top of the home page every
        5 seconds, lowest Order first.
      </p>
      <div className={table.wrap}>
        <table className={table.table}>
          <thead className={table.thead}>
            <tr>
              <th className={table.th}>Image</th>
              <th className={table.th}>Heading</th>
              <th className={table.th}>Link</th>
              <th className={table.th}>Order</th>
              <th className={table.th}>Shown</th>
              <th className={`${table.th} text-right`}>Action</th>
            </tr>
          </thead>
          <tbody>
            {banners.map((b) => {
              const id = String(b._id);
              const name = b.heading || b.highlight || `Slide ${b.sortOrder}`;
              return (
                <tr key={id} className={table.tr}>
                  <td className={table.td}>
                    {/* biome-ignore lint/performance/noImgElement: Cloudinary-resized thumbnail */}
                    <img
                      src={imageUrl(b.image.url, 320)}
                      alt=""
                      className="w-40 h-16 rounded object-cover bg-surface-container-low border border-outline-variant"
                    />
                  </td>
                  <td className={table.td}>
                    <Link
                      href={`/admin/banners/${id}/edit`}
                      className="hover:text-secondary font-title text-title-md"
                    >
                      {b.heading || b.highlight ? (
                        <>
                          <span className="block text-primary">
                            {b.heading}
                          </span>
                          <span className="block text-secondary">
                            {b.highlight}
                          </span>
                        </>
                      ) : (
                        <span className="text-on-surface-variant">
                          (no text)
                        </span>
                      )}
                    </Link>
                  </td>
                  <td className={`${table.td} font-mono text-label-sm`}>
                    {b.link || "—"}
                  </td>
                  <td className={`${table.td} tabular-nums`}>{b.sortOrder}</td>
                  <td className={table.td}>
                    <RowAction
                      action={toggleBannerActive.bind(null, id)}
                      label={b.isActive ? `Hide ${name}` : `Show ${name}`}
                    >
                      <Switch on={b.isActive} />
                    </RowAction>
                  </td>
                  <td className={`${table.td} text-right`}>
                    <div className="inline-flex items-start gap-gutter-xs">
                      <Link
                        href={`/admin/banners/${id}/edit`}
                        aria-label={`Edit ${name}`}
                        title="Edit"
                        className="w-9 h-9 rounded-full flex items-center justify-center text-primary hover:bg-primary-container"
                      >
                        <Icon name="edit" className="text-title-lg" />
                      </Link>
                      <RowAction
                        action={deleteBanner.bind(null, id)}
                        confirm={`Delete "${name}"? This cannot be undone.`}
                        label={`Delete ${name}`}
                        className="w-9 h-9 rounded-full flex items-center justify-center text-error hover:bg-error/10"
                      >
                        <Icon name="delete" className="text-title-lg" />
                      </RowAction>
                    </div>
                  </td>
                </tr>
              );
            })}
            {banners.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-gutter-md py-gutter-xl text-center text-on-surface-variant"
                >
                  No slides yet. Until you add one, the home page shows three
                  built-in slides.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
