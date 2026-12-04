import Link from "next/link";
import { Suspense } from "react";
import AdminLoading from "@/app/admin/loading";
import { Badge, Card, PageHeader, table } from "@/components/admin/ui";
import Icon from "@/components/ui/Icon";
import { requireAdmin } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import { formatDate } from "@/lib/format";
import Page from "@/models/Page";
import { CONTENT_PAGES } from "./content-pages";

export const metadata = { title: "Pages" };

export default function PagesPage() {
  return (
    <>
      <PageHeader title="Pages" crumbs={[{ label: "Pages" }]} />
      <Suspense fallback={<AdminLoading />}>
        <PageTable />
      </Suspense>
    </>
  );
}

async function PageTable() {
  await requireAdmin("/admin/pages");
  await connectDB();
  const saved = await Page.find({ slug: { $in: Object.keys(CONTENT_PAGES) } })
    .select("slug title content updatedAt")
    .lean();
  const bySlug = new Map(saved.map((p) => [p.slug, p]));

  return (
    <Card className="overflow-hidden">
      <div className={table.wrap}>
        <table className={table.table}>
          <thead className={table.thead}>
            <tr>
              <th className={table.th}>Page</th>
              <th className={table.th}>Web address</th>
              <th className={table.th}>Content</th>
              <th className={table.th}>Updated</th>
              <th className={`${table.th} text-right`}>Action</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(CONTENT_PAGES).map(([slug, def]) => {
              const page = bySlug.get(slug);
              const hasContent = Boolean(
                page?.content?.replace(/<[^>]+>/g, "").trim(),
              );
              return (
                <tr key={slug} className={table.tr}>
                  <td className={table.td}>
                    <Link
                      href={`/admin/pages/${slug}`}
                      className="font-title text-title-md hover:text-secondary"
                    >
                      {page?.title ?? def.title}
                    </Link>
                  </td>
                  <td className={`${table.td} font-mono text-mono-md`}>
                    {def.path}
                  </td>
                  <td className={table.td}>
                    {hasContent ? (
                      <Badge tone="success">Written</Badge>
                    ) : (
                      <Badge tone="warning">Empty</Badge>
                    )}
                  </td>
                  <td className={`${table.td} whitespace-nowrap`}>
                    {formatDate(page?.updatedAt)}
                  </td>
                  <td className={`${table.td} text-right`}>
                    <Link
                      href={`/admin/pages/${slug}`}
                      aria-label={`Edit ${def.title}`}
                      title="Edit"
                      className="inline-flex w-9 h-9 rounded-full items-center justify-center text-primary hover:bg-primary-container"
                    >
                      <Icon name="edit" className="text-title-lg" />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
