import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import AdminLoading from "@/app/admin/loading";
import ExpandableRow from "@/components/admin/ExpandableRow";
import OrderStatusControl from "@/components/admin/OrderStatusControl";
import Pagination from "@/components/admin/Pagination";
import { Badge, Card, PageHeader, table } from "@/components/admin/ui";
import Icon from "@/components/ui/Icon";
import { requireAdmin } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import { formatDate, formatInr } from "@/lib/format";
import { imageUrl } from "@/lib/image-url";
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

const COLUMNS = 11; // cells after the arrow

// The order's items, shown when its row is opened.
function OrderItems({ items }) {
  return (
    <table className="text-left font-body text-body-md">
      <thead className={table.thead}>
        <tr>
          <th className={table.th}>Product ID</th>
          <th className={table.th}>Product Title</th>
          <th className={table.th}>Image</th>
          <th className={table.th}>Quantity</th>
          <th className={table.th}>Price</th>
          <th className={table.th}>Sub Total</th>
        </tr>
      </thead>
      <tbody className="bg-surface">
        {items.map((it) => (
          <tr key={it.sku} className="border-t border-outline-variant">
            <td className={`${table.td} font-mono text-label-sm`}>
              <Link
                href={`/admin/products/${it.product}/edit`}
                className="hover:text-secondary"
              >
                {String(it.product)}
              </Link>
            </td>
            <td className={table.td}>
              {it.title}
              <span className="block font-mono text-label-sm text-on-surface-variant">
                {it.sku}
              </span>
            </td>
            <td className={table.td}>
              {it.image ? (
                // biome-ignore lint/performance/noImgElement: Cloudinary-resized thumbnail
                <img
                  src={imageUrl(it.image, 96)}
                  alt=""
                  className="w-12 h-12 rounded object-contain bg-surface-container-low border border-outline-variant"
                />
              ) : (
                <span className="w-12 h-12 rounded bg-surface-container flex items-center justify-center text-outline">
                  <Icon name="image" className="text-title-lg" />
                </span>
              )}
            </td>
            <td className={table.td}>{it.qty}</td>
            <td className={`${table.td} whitespace-nowrap`}>
              {formatInr(it.unitPrice)}
            </td>
            <td className={`${table.td} whitespace-nowrap`}>
              {formatInr(it.lineTotal)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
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
      "orderNumber user email shippingAddress items amounts.total status attention invoiceNumber createdAt",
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
              <th className={table.th}>
                <span className="sr-only">Items</span>
              </th>
              <th className={table.th}>Order ID</th>
              <th className={table.th}>Name</th>
              <th className={table.th}>Phone Number</th>
              <th className={table.th}>Address</th>
              <th className={table.th}>Pincode</th>
              <th className={table.th}>Total Amount</th>
              <th className={table.th}>Email</th>
              <th className={table.th}>User ID</th>
              <th className={table.th}>Order Status</th>
              <th className={table.th}>Date</th>
              <th className={table.th}>Invoice</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => {
              const id = String(o._id);
              const a = o.shippingAddress ?? {};
              return (
                <ExpandableRow
                  key={id}
                  label={o.orderNumber}
                  colSpan={COLUMNS}
                  className={table.tr}
                  details={<OrderItems items={o.items} />}
                >
                  <td className={`${table.td} whitespace-nowrap`}>
                    <Link
                      href={`/admin/orders/${id}`}
                      className="font-mono text-mono-md text-primary font-semibold hover:text-secondary"
                    >
                      {o.orderNumber}
                    </Link>
                    {o.attention?.reason && (
                      <span className="block">
                        <Badge tone="danger">Needs attention</Badge>
                      </span>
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
                    <Link
                      href={`/admin/users?q=${encodeURIComponent(o.email)}`}
                      className="font-mono text-label-sm text-primary hover:text-secondary"
                    >
                      {String(o.user)}
                    </Link>
                  </td>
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
                  <td className={table.td}>
                    {o.invoiceNumber ? (
                      <a
                        href={`/admin/orders/${id}/invoice`}
                        aria-label={`Download invoice ${o.invoiceNumber}`}
                        title={`Invoice ${o.invoiceNumber}`}
                        className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface hover:text-secondary"
                      >
                        <Icon name="download" className="text-title-lg" />
                      </a>
                    ) : (
                      <span
                        title="The invoice is created when payment is received"
                        className="w-10 h-10 rounded-full flex items-center justify-center text-outline-variant"
                      >
                        <Icon name="download" className="text-title-lg" />
                      </span>
                    )}
                  </td>
                </ExpandableRow>
              );
            })}
            {orders.length === 0 && (
              <tr>
                <td
                  colSpan={COLUMNS + 1}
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
