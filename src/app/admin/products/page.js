import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import AdminLoading from "@/app/admin/loading";
import BulkBar, { SelectAll } from "@/components/admin/BulkBar";
import CategoryCascade from "@/components/admin/CategoryCascade";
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
import { formatInr } from "@/lib/format";
import { imageUrl } from "@/lib/image-url";
import { objectId } from "@/lib/validators/admin";
import Product from "@/models/Product";
import {
  deleteProduct,
  setProductsEnabled,
  toggleProductBestSeller,
  toggleProductEnabled,
} from "./actions";
import { getBrandOptions, getCategoryOptions } from "./data";

export const metadata = { title: "Products" };

const PER_PAGE = 25;
const BULK_FORM = "bulk-products";

const selectClass =
  "rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-sm font-body text-body-md outline-none focus:border-secondary";

export default function ProductsPage({ searchParams }) {
  return (
    <>
      <PageHeader
        title="Product List"
        crumbs={[{ label: "Products" }]}
        action={
          <div className="flex flex-wrap gap-gutter-sm">
            <Link
              href="/admin/products/bulk"
              className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded border border-outline-variant bg-surface font-label text-label-lg uppercase tracking-wide hover:border-secondary hover:text-secondary"
            >
              <Icon name="upload_file" className="text-title-lg" />
              Bulk Price & Stock
            </Link>
            <PrimaryLink href="/admin/products/new">Add Product</PrimaryLink>
          </div>
        }
      />
      <Suspense fallback={<AdminLoading />}>
        <ProductTable searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function ProductTable({ searchParams }) {
  await requireAdmin("/admin/products");
  const sp = await searchParams;
  const one = (k) => (Array.isArray(sp[k]) ? sp[k][0] : sp[k]) ?? "";
  const filters = {
    q: one("q").trim(),
    brand: objectId.safeParse(one("brand")).success ? one("brand") : "",
    category: objectId.safeParse(one("category")).success
      ? one("category")
      : "",
    status: ["enabled", "disabled", "bestseller"].includes(one("status"))
      ? one("status")
      : "",
  };
  const page = Math.max(1, Number.parseInt(one("page"), 10) || 1);

  const query = {};
  if (filters.q) {
    const rx = new RegExp(escapeRegex(filters.q), "i");
    query.$or = [{ title: rx }, { slug: rx }, { "variants.sku": rx }];
  }
  if (filters.brand) query.brand = filters.brand;
  if (filters.category) query.categoryTrail = filters.category;
  if (filters.status === "bestseller") query.isBestSeller = true;
  else if (filters.status) query.isEnabled = filters.status === "enabled";

  await connectDB();
  const [categories, brands, total] = await Promise.all([
    getCategoryOptions(),
    getBrandOptions(),
    Product.countDocuments(query),
  ]);
  const pageCount = Math.max(1, Math.ceil(total / PER_PAGE));
  const current = Math.min(page, pageCount);
  const products = await Product.find(query)
    .sort({ updatedAt: -1, _id: 1 })
    .skip((current - 1) * PER_PAGE)
    .limit(PER_PAGE)
    .select(
      "title slug brand category categoryTrail images variants isEnabled isObsolete isBestSeller minPrice maxPrice isPurchasable",
    )
    .lean();

  const brandName = new Map(brands.map((b) => [b.id, b.name]));
  const brandsOff = new Set(brands.filter((b) => !b.isActive).map((b) => b.id));
  const catById = new Map(categories.map((c) => [c.id, c]));
  const hiddenCats = new Set(
    categories.filter((c) => !c.isActive).map((c) => c.id),
  );
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, v]) => v),
  );
  const back = new URLSearchParams({
    ...params,
    ...(current > 1 ? { page: String(current) } : {}),
  }).toString();

  return (
    <Card className="overflow-hidden">
      <Form
        action="/admin/products"
        className="flex flex-wrap items-end gap-gutter-sm p-gutter-md"
      >
        <div className="relative w-full sm:w-72">
          <Icon
            name="search"
            className="absolute left-gutter-sm top-1/2 -translate-y-1/2 text-on-surface-variant text-title-lg"
          />
          <input
            name="q"
            defaultValue={filters.q}
            placeholder="Name or model number"
            aria-label="Search products"
            className="w-full rounded border border-outline-variant bg-surface pl-gutter-xl pr-gutter-md py-gutter-sm font-body text-body-md outline-none focus:border-secondary"
          />
        </div>
        <CategoryCascade
          name="category"
          defaultValue={filters.category}
          categories={categories.map((c) => ({
            id: c.id,
            name: c.name,
            level: c.level,
            ancestors: c.ancestors,
          }))}
          className={`${selectClass} max-w-56`}
        />
        <select
          name="brand"
          defaultValue={filters.brand}
          aria-label="Brand"
          className={selectClass}
        >
          <option value="">All brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
        <select
          name="status"
          defaultValue={filters.status}
          aria-label="Status"
          className={selectClass}
        >
          <option value="">Enabled & disabled</option>
          <option value="enabled">Enabled</option>
          <option value="disabled">Disabled</option>
          <option value="bestseller">Best Sellers</option>
        </select>
        <button
          type="submit"
          className="px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg"
        >
          Filter
        </button>
        {Object.keys(params).length > 0 && (
          <Link
            href="/admin/products"
            className="px-gutter-sm py-gutter-sm font-label text-label-lg text-on-surface-variant hover:text-secondary"
          >
            Clear
          </Link>
        )}
      </Form>

      <div className="px-gutter-md pb-gutter-md">
        <BulkBar
          formId={BULK_FORM}
          actions={[
            {
              intent: "on",
              label: "Switch on",
              action: setProductsEnabled.bind(null, true),
            },
            {
              intent: "off",
              label: "Switch off",
              action: setProductsEnabled.bind(null, false),
            },
          ]}
        />
      </div>

      <div className={table.wrap}>
        <table className={table.table}>
          <thead className={table.thead}>
            <tr>
              <th className={table.th}>
                <SelectAll
                  formId={BULK_FORM}
                  label="Select all products on this page"
                />
              </th>
              <th className={table.th}>Image</th>
              <th className={table.th}>Product</th>
              <th className={table.th}>Brand</th>
              <th className={table.th}>Category</th>
              <th className={table.th}>Price</th>
              <th className={table.th}>Models</th>
              <th className={table.th}>Stock</th>
              <th className={table.th}>Enabled</th>
              <th className={table.th}>Best Seller</th>
              <th className={`${table.th} text-right`}>Action</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const id = String(p._id);
              const sellable = p.variants.filter(
                (v) => v.isEnabled && v.price > 0,
              );
              const stock = sellable.reduce((n, v) => n + (v.stock ?? 0), 0);
              const hiddenBecause = !p.isEnabled
                ? "switched off"
                : !p.isPurchasable
                  ? "no priced model"
                  : p.categoryTrail.some((c) => hiddenCats.has(String(c)))
                    ? "category hidden"
                    : brandsOff.has(String(p.brand))
                      ? "brand switched off"
                      : null;
              const editHref = `/admin/products/${id}/edit${back ? `?back=${encodeURIComponent(back)}` : ""}`;
              return (
                <tr key={id} className={table.tr}>
                  <td className={table.td}>
                    <input
                      type="checkbox"
                      name="ids"
                      value={id}
                      form={BULK_FORM}
                      aria-label={`Select ${p.title}`}
                      className="w-4 h-4 accent-primary"
                    />
                  </td>
                  <td className={table.td}>
                    {p.images?.[0]?.url ? (
                      // biome-ignore lint/performance/noImgElement: Cloudinary-resized thumbnail
                      <img
                        src={imageUrl(p.images[0].url, 80)}
                        alt=""
                        className="w-12 h-12 rounded object-contain bg-surface-container-low border border-outline-variant"
                      />
                    ) : (
                      <span className="w-12 h-12 rounded bg-surface-container flex items-center justify-center text-outline">
                        <Icon name="image" className="text-title-lg" />
                      </span>
                    )}
                  </td>
                  <td className={`${table.td} min-w-56`}>
                    <Link
                      href={editHref}
                      className="hover:text-secondary font-title text-title-md"
                    >
                      {p.title}
                    </Link>
                    <div className="flex flex-wrap items-center gap-gutter-xs mt-1">
                      {hiddenBecause ? (
                        <Badge tone="warning">
                          Not on sale: {hiddenBecause}
                        </Badge>
                      ) : (
                        <Badge tone="success">On sale</Badge>
                      )}
                      {p.isObsolete && <Badge>Obsolete</Badge>}
                    </div>
                  </td>
                  <td className={table.td}>
                    {brandName.get(String(p.brand)) ?? "—"}
                  </td>
                  <td className={`${table.td} min-w-48 text-body-sm`}>
                    {p.categoryTrail
                      .map((c) => catById.get(String(c))?.name)
                      .filter(Boolean)
                      .join(" › ") || "—"}
                  </td>
                  <td className={`${table.td} whitespace-nowrap`}>
                    {p.minPrice == null
                      ? "—"
                      : p.minPrice === p.maxPrice
                        ? formatInr(p.minPrice)
                        : `${formatInr(p.minPrice)} – ${formatInr(p.maxPrice)}`}
                  </td>
                  <td className={table.td}>
                    {sellable.length}/{p.variants.length}
                    <span className="block font-body text-body-sm text-on-surface-variant">
                      priced
                    </span>
                  </td>
                  <td className={table.td}>{sellable.length ? stock : "—"}</td>
                  <td className={table.td}>
                    <RowAction
                      action={toggleProductEnabled.bind(null, id)}
                      label={
                        p.isEnabled
                          ? `Switch off ${p.title}`
                          : `Switch on ${p.title}`
                      }
                    >
                      <Switch on={p.isEnabled} />
                    </RowAction>
                  </td>
                  <td className={table.td}>
                    <RowAction
                      action={toggleProductBestSeller.bind(null, id)}
                      label={
                        p.isBestSeller
                          ? `Remove ${p.title} from Best Sellers`
                          : `Add ${p.title} to Best Sellers`
                      }
                    >
                      <Switch on={Boolean(p.isBestSeller)} />
                    </RowAction>
                  </td>
                  <td className={`${table.td} text-right`}>
                    <div className="inline-flex items-start gap-gutter-xs">
                      <Link
                        href={editHref}
                        aria-label={`Edit ${p.title}`}
                        title="Edit"
                        className="w-9 h-9 rounded-full flex items-center justify-center text-primary hover:bg-primary-container"
                      >
                        <Icon name="edit" className="text-title-lg" />
                      </Link>
                      <RowAction
                        action={deleteProduct.bind(null, id)}
                        confirm={`Delete "${p.title}" and its images? This cannot be undone.`}
                        label={`Delete ${p.title}`}
                        className="w-9 h-9 rounded-full flex items-center justify-center text-error hover:bg-error/10"
                      >
                        <Icon name="delete" className="text-title-lg" />
                      </RowAction>
                    </div>
                  </td>
                </tr>
              );
            })}
            {products.length === 0 && (
              <tr>
                <td
                  colSpan={11}
                  className="px-gutter-md py-gutter-xl text-center text-on-surface-variant"
                >
                  No products match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination
        basePath="/admin/products"
        params={params}
        page={current}
        pageCount={pageCount}
        total={total}
        perPage={PER_PAGE}
      />
    </Card>
  );
}
