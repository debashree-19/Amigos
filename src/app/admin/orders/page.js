import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import AdminLoading from "@/app/admin/loading";
import OrderStatusControl from "@/components/admin/OrderStatusControl";
import Pagination from "@/components/admin/Pagination";
import { Badge, Card, PageHeader, table } from "@/components/admin/ui";
import Icon from "@/components/ui/Icon";
import { requireAdmin } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import { formatDate, formatInr } from "@/lib/format";
import { STATUS_INFO } from "@/lib/order-status";
import Order from "@/models/Order";
import { updateOrderStatus } from "./actions";

export const metadata = { title: "Orders" };

const PER_PAGE = 25;
const UNPLACED = ["pending_payment", "expired"];
const selectClass =
  "rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-sm font-body text-body-md outline-none focus:border-secondary";

export default function OrdersPage({ searchParams }) {
  return (
    <>
      <PageHeader title="Orders" crumbs={[{ label: "Orders" }]} />
      <Suspense fallback={<AdminLoading />}>
        <OrderTable searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function OrderTable({ searchParams }) {
  await requireAdmin("/admin/orders");
  const sp = await searchParams;
  const one = (k) => (Array.isArray(sp[k]) ? sp[k][0] : sp[k]) ?? "";
  const status = one("status");
  const filters = {
    q: one("q").trim(),
    status:
      status in STATUS_INFO || status === "all" || status === "attention"
        ? status
        : "",
  };
  const page = Math.max(1, Number.parseInt(one("page"), 10) || 1);

  const query = {};
  if (filters.q) {
    const rx = new RegExp(escapeRegex(filters.q), "i");
    query.$or = [
      { orderNumber: rx },
      { email: rx },
      { "shippingAddress.fullName": rx },
      { "shippingAddress.phone": rx },
    ];
  }
  // By default, only orders that were actually placed (paid at some point).
  if (!filters.status) query.status = { $nin: UNPLACED };
  else if (filters.status === "attention")
    query["attention.reason"] = { $nin: [null, ""] };
  else if (filters.status !== "all") query.status = filters.status;

  await connectDB();
  const total = await Order.countDocuments(query);
  const pageCount = Math.max(1, Math.ceil(total / PER_PAGE));
  const current = Math.min(page, pageCount);
  const orders = await Order.find(query)
    .sort({ createdAt: -1, _id: 1 })
    .skip((current - 1) * PER_PAGE)
    .limit(PER_PAGE)
    .select(
      "orderNumber email shippingAddress items.qty amounts.total status attention createdAt",
    )
    .lean();
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, v]) => v),
  );

  return (
    <Card className="overflow-hidden">
      <Form
        action="/admin/orders"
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
            placeholder="Order no., name, email or phone"
            aria-label="Search orders"
            className="w-full rounded border border-outline-variant bg-surface pl-gutter-xl pr-gutter-md py-gutter-sm font-body text-body-md outline-none focus:border-secondary"
          />
        </div>
        <select
          name="status"
          defaultValue={filters.status}
          aria-label="Status"
          className={selectClass}
        >
          <option value="">Placed orders</option>
          <option value="attention">Needs attention</option>
          {Object.entries(STATUS_INFO).map(([k, { label }]) => (
            <option key={k} value={k}>
              {label}
            </option>
          ))}
          <option value="all">All, including unpaid</option>
        </select>
        <button
          type="submit"
          className="px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg"
        >
          Filter
        </button>
        {Object.keys(params).length > 0 && (
          <Link
            href="/admin/orders"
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
              <th className={table.th}>Order</th>
              <th className={table.th}>Name</th>
              <th className={table.th}>Phone</th>
              <th className={table.th}>Address</th>
              <th className={table.th}>Pincode</th>
              <th className={table.th}>Total</th>
              <th className={table.th}>Email</th>
              <th className={table.th}>Status</th>
              <th className={table.th}>Date</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => {
              const id = String(o._id);
              const a = o.shippingAddress ?? {};
              const units = o.items.reduce((n, i) => n + i.qty, 0);
              return (
                <tr key={id} className={table.tr}>
                  <td className={`${table.td} whitespace-nowrap`}>
                    <Link
                      href={`/admin/orders/${id}`}
                      className="font-mono text-mono-md text-primary font-semibold hover:text-secondary"
                    >
                      {o.orderNumber}
                    </Link>
                    <span className="block font-body text-body-sm text-on-surface-variant">
                      {units} item{units === 1 ? "" : "s"}
                    </span>
                    {o.attention?.reason && (
                      <Badge tone="danger">Needs attention</Badge>
                    )}
                  </td>
                  <td className={`${table.td} min-w-36`}>{a.fullName}</td>
                  <td className={`${table.td} whitespace-nowrap`}>{a.phone}</td>
                  <td className={`${table.td} min-w-56 text-body-sm`}>
                    {[a.line1, a.line2, a.city, a.state]
                      .filter(Boolean)
                      .join(", ")}
                  </td>
                  <td className={table.td}>{a.pincode}</td>
                  <td className={`${table.td} whitespace-nowrap`}>
                    {formatInr(o.amounts?.total)}
                  </td>
                  <td className={table.td}>{o.email}</td>
                  <td className={table.td}>
                    <OrderStatusControl
                      action={updateOrderStatus.bind(null, id)}
                      status={o.status}
                      orderNumber={o.orderNumber}
                    />
                  </td>
                  <td className={`${table.td} whitespace-nowrap`}>
                    {formatDate(o.createdAt)}
                  </td>
                </tr>
              );
            })}
            {orders.length === 0 && (
              <tr>
                <td
                  colSpan={9}
                  className="px-gutter-md py-gutter-xl text-center text-on-surface-variant"
                >
                  No orders match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination
        basePath="/admin/orders"
        params={params}
        page={current}
        pageCount={pageCount}
        total={total}
        perPage={PER_PAGE}
      />
    </Card>
  );
}
