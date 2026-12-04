import Form from "next/form";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AdminLoading from "@/app/admin/loading";
import ArticleForm from "@/components/admin/ArticleForm";
import Pagination from "@/components/admin/Pagination";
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
import { connectDB } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { imageUrl } from "@/lib/image-url";
import { objectId } from "@/lib/validators/admin";
import Blog from "@/models/Blog";
import { deleteArticle, saveArticle, toggleArticlePublished } from "./actions";
import { SECTIONS } from "./sections";

// Pages shared by Learning Center and Blogs; each route passes its section.

const PER_PAGE = 25;
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function ArticleListPage({ section, searchParams }) {
  const s = SECTIONS[section];
  return (
    <>
      <PageHeader
        title={`${s.noun} List`}
        crumbs={[{ label: s.title }]}
        action={<PrimaryLink href={`${s.base}/new`}>Add {s.noun}</PrimaryLink>}
      />
      <Suspense fallback={<AdminLoading />}>
        <ArticleTable section={section} searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function ArticleTable({ section, searchParams }) {
  const s = SECTIONS[section];
  await requireAdmin(s.base);
  const sp = await searchParams;
  const one = (k) => (Array.isArray(sp[k]) ? sp[k][0] : sp[k]) ?? "";
  const filters = {
    q: one("q").trim(),
    status: ["draft", "published"].includes(one("status")) ? one("status") : "",
  };
  const page = Math.max(1, Number.parseInt(one("page"), 10) || 1);

  const query = { section };
  if (filters.q) query.title = new RegExp(escapeRegex(filters.q), "i");
  if (filters.status) query.status = filters.status;

  await connectDB();
  const total = await Blog.countDocuments(query);
  const pageCount = Math.max(1, Math.ceil(total / PER_PAGE));
  const current = Math.min(page, pageCount);
  const rows = await Blog.find(query)
    .sort({ updatedAt: -1, _id: 1 })
    .skip((current - 1) * PER_PAGE)
    .limit(PER_PAGE)
    .select("title slug cover status publishedAt updatedAt")
    .lean();
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, v]) => v),
  );
  const noun = s.noun.toLowerCase();

  return (
    <Card className="overflow-hidden">
      <Form
        action={s.base}
        className="flex flex-wrap items-end gap-gutter-sm p-gutter-md"
      >
        <div className="relative w-full sm:w-80">
          <Icon
            name="search"
            className="absolute left-gutter-sm top-1/2 -translate-y-1/2 text-on-surface-variant text-title-lg"
          />
          <input
            name="q"
            defaultValue={filters.q}
            placeholder="Search by title"
            aria-label={`Search ${noun}s`}
            className="w-full rounded border border-outline-variant bg-surface pl-gutter-xl pr-gutter-md py-gutter-sm font-body text-body-md outline-none focus:border-secondary"
          />
        </div>
        <select
          name="status"
          defaultValue={filters.status}
          aria-label="Status"
          className="rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-sm font-body text-body-md outline-none focus:border-secondary"
        >
          <option value="">Published & drafts</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
        </select>
        <button
          type="submit"
          className="px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg"
        >
          Filter
        </button>
        {Object.keys(params).length > 0 && (
          <Link
            href={s.base}
            className="px-gutter-sm py-gutter-sm font-label text-label-lg text-on-surface-variant hover:text-secondary"
          >
            Clear
          </Link>
        )}
      </Form>
      <div className={table.wrap}>
        <table className={table.table}>
          <thead className={table.thead}>
            <tr>
              <th className={table.th}>Cover</th>
              <th className={table.th}>Title</th>
              <th className={table.th}>Status</th>
              <th className={table.th}>Published</th>
              <th className={table.th}>Updated</th>
              <th className={table.th}>Live</th>
              <th className={`${table.th} text-right`}>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => {
              const id = String(a._id);
              const live = a.status === "published";
              return (
                <tr key={id} className={table.tr}>
                  <td className={table.td}>
                    {a.cover?.url ? (
                      // biome-ignore lint/performance/noImgElement: Cloudinary-resized thumbnail
                      <img
                        src={imageUrl(a.cover.url, 160)}
                        alt=""
                        className="w-20 h-12 rounded object-cover bg-surface-container-low border border-outline-variant"
                      />
                    ) : (
                      <span className="w-20 h-12 rounded bg-surface-container flex items-center justify-center text-outline">
                        <Icon name="image" className="text-title-lg" />
                      </span>
                    )}
                  </td>
                  <td className={`${table.td} min-w-64`}>
                    <Link
                      href={`${s.base}/${id}/edit`}
                      className="font-title text-title-md hover:text-secondary"
                    >
                      {a.title}
                    </Link>
                    <p className="font-mono text-label-sm text-on-surface-variant">
                      {a.slug}
                    </p>
                  </td>
                  <td className={table.td}>
                    <Badge tone={live ? "success" : "neutral"}>
                      {live ? "Published" : "Draft"}
                    </Badge>
                  </td>
                  <td className={`${table.td} whitespace-nowrap`}>
                    {formatDate(a.publishedAt)}
                  </td>
                  <td className={`${table.td} whitespace-nowrap`}>
                    {formatDate(a.updatedAt)}
                  </td>
                  <td className={table.td}>
                    <RowAction
                      action={toggleArticlePublished.bind(null, id)}
                      label={
                        live ? `Unpublish ${a.title}` : `Publish ${a.title}`
                      }
                    >
                      <Switch on={live} />
                    </RowAction>
                  </td>
                  <td className={`${table.td} text-right`}>
                    <div className="inline-flex items-start gap-gutter-xs">
                      <Link
                        href={`${s.base}/${id}/edit`}
                        aria-label={`Edit ${a.title}`}
                        title="Edit"
                        className="w-9 h-9 rounded-full flex items-center justify-center text-primary hover:bg-primary-container"
                      >
                        <Icon name="edit" className="text-title-lg" />
                      </Link>
                      <RowAction
                        action={deleteArticle.bind(null, id)}
                        confirm={`Delete "${a.title}" and its images? This cannot be undone.`}
                        label={`Delete ${a.title}`}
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
                  colSpan={7}
                  className="px-gutter-md py-gutter-xl text-center text-on-surface-variant"
                >
                  {total === 0 && !filters.q && !filters.status
                    ? `No ${noun}s yet.`
                    : `No ${noun}s match these filters.`}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination
        basePath={s.base}
        params={params}
        page={current}
        pageCount={pageCount}
        total={total}
        perPage={PER_PAGE}
      />
    </Card>
  );
}

const EMPTY = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  cover: null,
  status: "draft",
};

export function NewArticlePage({ section }) {
  const s = SECTIONS[section];
  return (
    <>
      <PageHeader
        title={`Add ${s.noun}`}
        crumbs={[{ label: s.title, href: s.base }, { label: "Add" }]}
      />
      <Suspense fallback={<AdminLoading />}>
        <NewArticleForm section={section} />
      </Suspense>
    </>
  );
}

async function NewArticleForm({ section }) {
  const s = SECTIONS[section];
  await requireAdmin(`${s.base}/new`);
  return (
    <ArticleForm
      action={saveArticle.bind(null, section, null)}
      initial={EMPTY}
      noun={s.noun}
      cancelHref={s.base}
      submitLabel={`Add ${s.noun}`}
    />
  );
}

export function EditArticlePage({ section, params }) {
  const s = SECTIONS[section];
  return (
    <>
      <PageHeader
        title={`Edit ${s.noun}`}
        crumbs={[{ label: s.title, href: s.base }, { label: "Edit" }]}
      />
      <Suspense fallback={<AdminLoading />}>
        <EditArticleForm section={section} params={params} />
      </Suspense>
    </>
  );
}

async function EditArticleForm({ section, params }) {
  const s = SECTIONS[section];
  const { id } = await params;
  await requireAdmin(`${s.base}/${id}/edit`);
  if (!objectId.safeParse(id).success) notFound();
  await connectDB();
  const a = await Blog.findOne({ _id: id, section }).lean();
  if (!a) notFound();
  return (
    <ArticleForm
      action={saveArticle.bind(null, section, id)}
      initial={{
        title: a.title,
        slug: a.slug,
        excerpt: a.excerpt ?? "",
        content: a.content ?? "",
        cover: a.cover
          ? { url: a.cover.url, publicId: a.cover.publicId }
          : null,
        status: a.status,
      }}
      noun={s.noun}
      cancelHref={s.base}
      submitLabel="Save Changes"
    />
  );
}
