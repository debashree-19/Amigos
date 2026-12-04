import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import AdminLoading from "@/app/admin/loading";
import OrderStatusControl from "@/components/admin/OrderStatusControl";
import { Badge, Card, PageHeader, table } from "@/components/admin/ui";
import Icon from "@/components/ui/Icon";
import { requireAdmin } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import { formatInr } from "@/lib/format";
import { imageUrl } from "@/lib/image-url";
import { STATUS_INFO } from "@/lib/order-status";
import { objectId } from "@/lib/validators/admin";
import Order from "@/models/Order";
import "@/models/User";
import { updateOrderStatus } from "../actions";

export const metadata = { title: "Order" };

const dateTime = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});

export default function OrderPage({ params }) {
  return (
    <>
      <PageHeader
        title="Order Details"
        crumbs={[
          { label: "Orders", href: "/admin/orders" },
          { label: "Details" },
        ]}
      />
      <Suspense fallback={<AdminLoading />}>
        <OrderDetails params={params} />
      </Suspense>
    </>
  );
}

function Address({ a }) {
  return (
    <p className="font-body text-body-md text-on-surface">
      {a.fullName}
      <br />
      {a.line1}
      {a.line2 && (
        <>
          <br />
          {a.line2}
        </>
      )}
      <br />
      {a.city}, {a.state} {a.pincode}
      <br />
      <span className="text-on-surface-variant">Phone: {a.phone}</span>
    </p>
  );
}

function Section({ title, children, className = "" }) {
  return (
    <Card className={`p-gutter-lg flex flex-col gap-gutter-sm ${className}`}>
      <h2 className="font-title text-title-lg text-on-surface">{title}</h2>
      {children}
    </Card>
  );
}

async function OrderDetails({ params }) {
  const { id } = await params;
  await requireAdmin(`/admin/orders/${id}`);
  if (!objectId.safeParse(id).success) notFound();
  await connectDB();
  const o = await Order.findById(id)
    .populate("user", "name email")
    .populate("statusHistory.by", "name")
    .lean();
  if (!o) notFound();

  const info = STATUS_INFO[o.status];
  const m = o.amounts;
  const rows = [
    ["Subtotal", m.subtotal],
    o.coupon?.code && [`Discount (${o.coupon.code})`, -m.discount],
    ["Taxable value", m.taxable],
    m.cgst > 0 && ["CGST", m.cgst],
    m.sgst > 0 && ["SGST", m.sgst],
    m.igst > 0 && ["IGST", m.igst],
    ["Shipping", m.shipping],
  ].filter(Boolean);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <Card className="p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <p className="font-mono text-headline-md font-semibold text-primary">
            {o.orderNumber}
          </p>
          <p className="font-body text-body-md text-on-surface-variant">
            Placed {dateTime.format(o.createdAt)}
            {o.invoiceNumber && ` · Invoice ${o.invoiceNumber}`}
          </p>
        </div>
        <div className="flex items-center gap-gutter-md">
          <Badge tone={info.tone}>{info.label}</Badge>
          <p className="font-title text-headline-md">{formatInr(m.total)}</p>
        </div>
      </Card>

      {o.attention?.reason && (
        <div
          role="alert"
          className="flex items-start gap-gutter-sm rounded border border-error bg-error/5 px-gutter-md py-gutter-sm font-body text-body-md text-error"
        >
          <Icon name="warning" className="text-title-lg" />
          <span>
            <strong>Needs attention:</strong> {o.attention.reason}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-gutter-lg">
        <div className="xl:col-span-2 flex flex-col gap-gutter-lg">
          <Card className="overflow-hidden">
            <h2 className="font-title text-title-lg text-on-surface px-gutter-lg py-gutter-md">
              Items
            </h2>
            <div className={table.wrap}>
              <table className={table.table}>
                <thead className={table.thead}>
                  <tr>
                    <th className={table.th}>Product</th>
                    <th className={table.th}>Qty</th>
                    <th className={table.th}>Unit price</th>
                    <th className={table.th}>GST</th>
                    <th className={`${table.th} text-right`}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {o.items.map((it) => (
                    <tr key={it.sku} className={table.tr}>
                      <td className={table.td}>
                        <div className="flex items-center gap-gutter-sm">
                          {it.image ? (
                            // biome-ignore lint/performance/noImgElement: Cloudinary-resized thumbnail
                            <img
                              src={imageUrl(it.image, 80)}
                              alt=""
                              className="w-12 h-12 rounded object-contain bg-surface-container-low border border-outline-variant"
                            />
                          ) : null}
                          <div>
                            <Link
                              href={`/admin/products/${it.product}/edit`}
                              className="hover:text-secondary"
                            >
                              {it.title}
                            </Link>
                            <p className="font-mono text-label-sm text-on-surface-variant">
                              {it.sku}
                              {it.hsn && ` · HSN ${it.hsn}`}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className={table.td}>{it.qty}</td>
                      <td className={`${table.td} whitespace-nowrap`}>
                        {formatInr(it.unitPrice)}
                      </td>
                      <td className={table.td}>{it.gstRate}%</td>
                      <td
                        className={`${table.td} text-right whitespace-nowrap`}
                      >
                        {formatInr(it.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <dl className="px-gutter-lg py-gutter-md border-t border-outline-variant flex flex-col gap-1 font-body text-body-md">
              {rows.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-gutter-md">
                  <dt className="text-on-surface-variant">{label}</dt>
                  <dd>
                    {value < 0 ? `− ${formatInr(-value)}` : formatInr(value)}
                  </dd>
                </div>
              ))}
              <div className="flex justify-between gap-gutter-md pt-gutter-xs border-t border-outline-variant font-title text-title-md">
                <dt>Total (incl. GST)</dt>
                <dd>{formatInr(m.total)}</dd>
              </div>
            </dl>
          </Card>

          <Section title="Status history">
            <ol className="flex flex-col gap-gutter-sm">
              {[...(o.statusHistory ?? [])].reverse().map((h, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: history entries have no id
                <li key={i} className="flex gap-gutter-sm">
                  <Icon
                    name="radio_button_checked"
                    className="text-title-md text-primary mt-0.5"
                  />
                  <div className="font-body text-body-md">
                    <strong>{STATUS_INFO[h.status]?.label ?? h.status}</strong>
                    <span className="text-on-surface-variant">
                      {" "}
                      · {dateTime.format(h.at)}
                      {h.by?.name && ` · by ${h.by.name}`}
                    </span>
                    {h.note && (
                      <p className="text-on-surface-variant whitespace-pre-line">
                        {h.note}
                      </p>
                    )}
                  </div>
                </li>
              ))}
              {!o.statusHistory?.length && (
                <li className="font-body text-body-sm text-on-surface-variant">
                  No changes yet.
                </li>
              )}
            </ol>
          </Section>
        </div>

        <div className="flex flex-col gap-gutter-lg">
          <Section title="Status">
            <OrderStatusControl
              action={updateOrderStatus.bind(null, id)}
              status={o.status}
              orderNumber={o.orderNumber}
              withNote
            />
          </Section>

          <Section title="Customer">
            <p className="font-body text-body-md">
              {o.user?.name ?? "Deleted user"}
              <br />
              <span className="text-on-surface-variant">{o.email}</span>
            </p>
            {o.user && (
              <Link
                href={`/admin/users?q=${encodeURIComponent(o.user.email)}`}
                className="font-label text-label-lg text-primary hover:text-secondary"
              >
                View in Users
              </Link>
            )}
          </Section>

          <Section title="Shipping address">
            <Address a={o.shippingAddress} />
          </Section>

          {(o.billing?.company || o.billing?.gstin || o.billing?.address) && (
            <Section title="Billing">
              {o.billing.company && (
                <p className="font-body text-body-md">{o.billing.company}</p>
              )}
              {o.billing.gstin && (
                <p className="font-mono text-mono-md">
                  GSTIN {o.billing.gstin}
                </p>
              )}
              {o.billing.address ? (
                <Address a={o.billing.address} />
              ) : (
                <p className="font-body text-body-sm text-on-surface-variant">
                  Same as shipping address
                </p>
              )}
            </Section>
          )}

          <Section title="Payment">
            <dl className="font-body text-body-md flex flex-col gap-1">
              <div className="flex justify-between gap-gutter-md">
                <dt className="text-on-surface-variant">Status</dt>
                <dd className="capitalize">{o.payment?.status ?? "—"}</dd>
              </div>
              {o.payment?.method && (
                <div className="flex justify-between gap-gutter-md">
                  <dt className="text-on-surface-variant">Method</dt>
                  <dd className="uppercase">{o.payment.method}</dd>
                </div>
              )}
              {o.payment?.razorpayPaymentId && (
                <div className="flex justify-between gap-gutter-md">
                  <dt className="text-on-surface-variant">Payment ID</dt>
                  <dd className="font-mono text-mono-md">
                    {o.payment.razorpayPaymentId}
                  </dd>
                </div>
              )}
              {o.payment?.razorpayOrderId && (
                <div className="flex justify-between gap-gutter-md">
                  <dt className="text-on-surface-variant">Razorpay order</dt>
                  <dd className="font-mono text-mono-md">
                    {o.payment.razorpayOrderId}
                  </dd>
                </div>
              )}
            </dl>
          </Section>
        </div>
      </div>
    </div>
  );
}
