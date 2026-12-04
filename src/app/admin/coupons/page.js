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
import { connectDB } from "@/lib/db";
import { formatDate, formatInr } from "@/lib/format";
import Coupon from "@/models/Coupon";
import { deleteCoupon, toggleCouponEnabled } from "./actions";
import { couponStatus, describeDiscount } from "./status";

export const metadata = { title: "Coupons" };

const STATUSES = [
  ["active", "Active"],
  ["scheduled", "Scheduled"],
  ["expired", "Expired"],
  ["used-up", "Used up"],
  ["disabled", "Disabled"],
];

const selectClass =
  "rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-sm font-body text-body-md outline-none focus:border-secondary";

export default function CouponsPage({ searchParams }) {
  return (
    <>
      <PageHeader
        title="Coupon List"
        crumbs={[{ label: "Coupons" }]}
        action={<PrimaryLink href="/admin/coupons/new">Add Coupon</PrimaryLink>}
      />
      <Suspense fallback={<AdminLoading />}>
        <CouponTable searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const SINGULAR = {
  categories: "category",
  brands: "brand",
  products: "product",
};
const appliesLabel = (c) => {
  if (c.appliesTo === "all") return "Everything";
  const n = c[c.appliesTo]?.length ?? 0;
  return `${n} ${n === 1 ? SINGULAR[c.appliesTo] : c.appliesTo}`;
};

async function CouponTable({ searchParams }) {
  await requireAdmin("/admin/coupons");
  const sp = await searchParams;
  const q = String(sp.q ?? "")
    .trim()
    .toUpperCase();
  const status = STATUSES.some(([k]) => k === sp.status) ? sp.status : "";

  await connectDB();
  const all = await Coupon.find().sort({ createdAt: -1 }).lean();
  const now = new Date();
  const rows = all
    .map((c) => ({ ...c, status: couponStatus(c, now) }))
    .filter(
      (c) =>
        (!q ||
          c.code.includes(q) ||
          c.description?.toUpperCase().includes(q)) &&
        (!status || c.status.key === status),
    );

  return (
    <Card className="overflow-hidden">
      <Form
        action="/admin/coupons"
        className="flex flex-wrap items-end gap-gutter-sm p-gutter-md"
      >
        <div className="relative w-full sm:w-72">
          <Icon
            name="search"
            className="absolute left-gutter-sm top-1/2 -translate-y-1/2 text-on-surface-variant text-title-lg"
          />
          <input
            name="q"
            defaultValue={sp.q ?? ""}
            placeholder="Code or description"
            aria-label="Search coupons"
            className="w-full rounded border border-outline-variant bg-surface pl-gutter-xl pr-gutter-md py-gutter-sm font-body text-body-md outline-none focus:border-secondary"
          />
        </div>
        <select
          name="status"
          defaultValue={status}
          aria-label="Status"
          className={selectClass}
        >
          <option value="">All statuses</option>
          {STATUSES.map(([k, label]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg"
        >
          Filter
        </button>
        {(q || status) && (
          <Link
            href="/admin/coupons"
            className="px-gutter-sm py-gutter-sm font-label text-label-lg text-on-surface-variant hover:text-secondary"
          >
            Clear
          </Link>
        )}
        <p className="ml-auto font-body text-body-sm text-on-surface-variant">
          {rows.length} of {all.length} coupons
        </p>
      </Form>

      <div className={table.wrap}>
        <table className={table.table}>
          <thead className={table.thead}>
            <tr>
              <th className={table.th}>Code</th>
              <th className={table.th}>Discount</th>
              <th className={table.th}>Min. order</th>
              <th className={table.th}>Applies to</th>
              <th className={table.th}>Valid</th>
              <th className={table.th}>Used</th>
              <th className={table.th}>Status</th>
              <th className={table.th}>Enabled</th>
              <th className={`${table.th} text-right`}>Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => {
              const id = String(c._id);
              return (
                <tr key={id} className={table.tr}>
                  <td className={`${table.td} min-w-40`}>
                    <Link
                      href={`/admin/coupons/${id}/edit`}
                      className="font-mono text-mono-md font-semibold hover:text-secondary"
                    >
                      {c.code}
                    </Link>
                    {c.description && (
                      <p className="font-body text-body-sm text-on-surface-variant">
                        {c.description}
                      </p>
                    )}
                  </td>
                  <td className={`${table.td} whitespace-nowrap`}>
                    {describeDiscount(c)}
                  </td>
                  <td className={`${table.td} whitespace-nowrap`}>
                    {c.minOrderValue ? formatInr(c.minOrderValue) : "—"}
                  </td>
                  <td className={table.td}>
                    {appliesLabel(c)}
                    {c.firstOrderOnly && (
                      <span className="block font-body text-body-sm text-on-surface-variant">
                        First order only
                      </span>
                    )}
                  </td>
                  <td className={`${table.td} whitespace-nowrap text-body-sm`}>
                    {c.startsAt || c.expiresAt ? (
                      <>
                        {c.startsAt && (
                          <span className="block">
                            From {formatDate(c.startsAt)}
                          </span>
                        )}
                        {c.expiresAt && (
                          <span className="block">
                            Until {formatDate(c.expiresAt)}
                          </span>
                        )}
                      </>
                    ) : (
                      "Always"
                    )}
                  </td>
                  <td className={`${table.td} whitespace-nowrap`}>
                    <Link
                      href={`/admin/coupons/${id}`}
                      className="hover:text-secondary underline-offset-2 hover:underline"
                    >
                      {c.usedCount} / {c.usageLimit ?? "∞"}
                    </Link>
                  </td>
                  <td className={table.td}>
                    <Badge tone={c.status.tone}>{c.status.label}</Badge>
                  </td>
                  <td className={table.td}>
                    <RowAction
                      action={toggleCouponEnabled.bind(null, id)}
                      label={
                        c.isEnabled
                          ? `Switch off ${c.code}`
                          : `Switch on ${c.code}`
                      }
                    >
                      <Switch on={c.isEnabled} />
                    </RowAction>
                  </td>
                  <td className={`${table.td} text-right`}>
                    <div className="inline-flex items-start gap-gutter-xs">
                      <Link
                        href={`/admin/coupons/${id}`}
                        aria-label={`Usage of ${c.code}`}
                        title="Usage"
                        className="w-9 h-9 rounded-full flex items-center justify-center text-primary hover:bg-primary-container"
                      >
                        <Icon name="receipt_long" className="text-title-lg" />
                      </Link>
                      <Link
                        href={`/admin/coupons/${id}/edit`}
                        aria-label={`Edit ${c.code}`}
                        title="Edit"
                        className="w-9 h-9 rounded-full flex items-center justify-center text-primary hover:bg-primary-container"
                      >
                        <Icon name="edit" className="text-title-lg" />
                      </Link>
                      <RowAction
                        action={deleteCoupon.bind(null, id)}
                        confirm={`Delete coupon ${c.code}? This cannot be undone.`}
                        label={`Delete ${c.code}`}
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
                  colSpan={9}
                  className="px-gutter-md py-gutter-xl text-center text-on-surface-variant"
                >
                  {all.length
                    ? "No coupons match these filters."
                    : "No coupons yet."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
