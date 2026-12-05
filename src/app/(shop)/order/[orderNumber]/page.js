import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Icon from "@/components/ui/Icon";
import { requireUser } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import { formatInr } from "@/lib/format";
import { imageUrl } from "@/lib/image-url";
import { PAID_STATUSES } from "@/lib/order-status";
import Order from "@/models/Order";

export const metadata = {
  title: "Your Order",
  robots: { index: false },
};

const dateTime = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Asia/Kolkata",
});

export default function OrderPage({ params }) {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-page-margin py-section h-96" />
      }
    >
      <OrderDetails params={params} />
    </Suspense>
  );
}

async function OrderDetails({ params }) {
  const { orderNumber } = await params;
  const user = await requireUser(`/order/${orderNumber}`);
  if (!/^AMG\d{6,}$/.test(orderNumber)) notFound();
  await connectDB();
  const o = await Order.findOne({ orderNumber }).lean();
  // Customers see only their own orders (admins can see any).
  if (!o || (String(o.user) !== user.id && user.role !== "admin")) notFound();

  const now = new Date();
  const status =
    o.status === "pending_payment" && o.expiresAt && o.expiresAt <= now
      ? "expired"
      : o.status;
  const paid = PAID_STATUSES.includes(status);
  const when = (s) => o.statusHistory.find((h) => h.status === s)?.at;
  const a = o.shippingAddress;
  const count = o.items.reduce((s, i) => s + i.qty, 0);

  const hero = {
    pending_payment: {
      icon: "schedule",
      badge: "AWAITING PAYMENT",
      title: "Your order is placed",
      text: `Complete payment by ${dateTime.format(o.expiresAt)} to confirm it. Online payment will open here.`,
    },
    expired: {
      icon: "timer_off",
      badge: "PAYMENT NOT RECEIVED",
      title: "This order has expired",
      text: "Payment wasn't completed in time, so nothing was charged. Your cart is still saved if you'd like to order again.",
    },
    cancelled: {
      icon: "cancel",
      badge: "CANCELLED",
      title: "This order was cancelled",
      text: "Contact us if you have any questions about this order.",
    },
    refunded: {
      icon: "currency_rupee",
      badge: "REFUNDED",
      title: "This order was refunded",
      text: "The refund goes back to the account you paid from.",
    },
  }[status] ?? {
    icon: "check_circle",
    badge: "PAYMENT VERIFIED",
    title: `Thank you, ${a.fullName}`,
    text: "Your order is confirmed. Your GST tax invoice is sent to your email.",
  };

  const steps = [
    { name: "Order Placed", icon: "receipt_long", at: o.createdAt, done: true },
    { name: "Payment", icon: "payments", at: when("paid"), done: paid },
    {
      name: "Dispatched",
      icon: "local_shipping",
      at: when("shipped"),
      done: ["shipped", "delivered"].includes(status),
    },
    {
      name: "Delivered",
      icon: "inventory_2",
      at: when("delivered"),
      done: status === "delivered",
    },
  ];

  return (
    <>
      <section className="bg-primary text-on-primary border-b-4 border-secondary">
        <div className="max-w-7xl mx-auto px-page-margin py-gutter-xl flex items-start gap-gutter-md">
          <div className="w-14 h-14 rounded-full bg-secondary flex items-center justify-center shrink-0">
            <Icon
              name={hero.icon}
              className="text-on-secondary text-headline-lg"
            />
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="px-gutter-sm py-0.5 rounded-full bg-tertiary text-on-tertiary font-label text-label-sm">
                {hero.badge}
              </span>
              <span className="font-mono text-label-lg text-primary-container">
                Order #{o.orderNumber}
              </span>
            </div>
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-primary">
              {hero.title}
            </h1>
            <p className="font-body text-body-md text-primary-container max-w-prose">
              {hero.text}
            </p>
          </div>
        </div>
      </section>

      {!["expired", "cancelled", "refunded"].includes(status) && (
        <section className="bg-secondary-container border-b border-outline-variant">
          <ol className="max-w-7xl mx-auto px-page-margin py-gutter-lg grid grid-cols-2 md:grid-cols-4 gap-gutter-md">
            {steps.map((s) => (
              <li
                key={s.name}
                className={`flex items-center gap-gutter-sm rounded-md bg-surface p-gutter-md border ${s.done ? "border-secondary" : "border-outline-variant"}`}
              >
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${s.done ? "bg-secondary text-on-secondary" : "bg-surface-container text-primary"}`}
                >
                  <Icon name={s.icon} className="text-title-md" />
                </div>
                <div className="flex flex-col">
                  <span className="font-title text-title-md text-on-surface">
                    {s.name}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                    {s.done && s.at ? dateTime.format(s.at) : "Pending"}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="max-w-7xl mx-auto px-page-margin py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
          <div className="rounded-md bg-surface border border-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-primary border-b border-outline-variant pb-gutter-sm">
              Ordered Instruments ({count})
            </h2>
            {o.items.map((i) => (
              <div
                key={i.sku}
                className="flex items-center gap-gutter-md border-b border-outline-variant pb-gutter-md last:border-0 last:pb-0"
              >
                <div className="w-16 h-16 shrink-0 rounded bg-surface-container-low border border-outline-variant p-gutter-xs flex items-center justify-center">
                  {i.image ? (
                    // biome-ignore lint/performance/noImgElement: Cloudinary-resized thumbnail
                    <img
                      src={imageUrl(i.image, 160)}
                      alt=""
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <Icon
                      name="image"
                      className="text-headline-md text-outline"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
                  <span className="font-mono text-label-sm text-primary break-all">
                    {i.sku}
                  </span>
                  <span className="font-title text-title-md text-on-surface">
                    {i.title}
                  </span>
                  <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
                    Qty: {i.qty} · {formatInr(i.unitPrice)} each
                  </span>
                </div>
                <span className="font-title text-title-lg text-secondary tabular-nums whitespace-nowrap">
                  {formatInr(i.lineTotal)}
                </span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <div className="rounded-md bg-surface-container-low border border-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
              <h3 className="font-headline text-headline-md text-primary">
                Delivery Address
              </h3>
              <p className="font-title text-title-md text-on-surface">
                {a.fullName}
              </p>
              <p className="font-body text-body-md text-on-surface-variant">
                {a.line1}
                {a.line2 ? `, ${a.line2}` : ""}, {a.city} - {a.pincode}
              </p>
              <p className="font-body text-body-sm text-on-surface-variant tabular-nums">
                {a.state}, India · {a.phone}
              </p>
            </div>
            <div className="rounded-md bg-surface-container-low border border-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
              <h3 className="font-headline text-headline-md text-primary">
                GST Billing Details
              </h3>
              {o.billing?.company && (
                <p className="font-title text-title-md text-on-surface">
                  {o.billing.company}
                </p>
              )}
              <p className="font-mono text-label-lg text-on-surface">
                {o.billing?.gstin
                  ? `GSTIN: ${o.billing.gstin}`
                  : "No GSTIN given"}
              </p>
              <p className="font-body text-body-sm text-on-surface-variant">
                {o.amounts.igst ? "IGST applies" : "CGST + SGST apply"} ·
                Invoice to {o.email}
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-md bg-secondary-container border-2 border-secondary p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between border-b border-secondary pb-gutter-sm">
            <h2 className="font-headline text-headline-md text-on-secondary-container">
              {paid ? "Payment Receipt" : "Order Summary"}
            </h2>
            <span className="px-gutter-sm py-0.5 rounded-full bg-primary text-on-primary font-label text-label-sm">
              {paid ? "PAID" : "UNPAID"}
            </span>
          </div>
          <dl className="flex flex-col gap-gutter-sm font-body text-body-md text-on-secondary-container">
            <Row label="Items" value={formatInr(o.amounts.subtotal)} />
            {o.amounts.discount > 0 && (
              <Row
                label={`Coupon ${o.coupon?.code ?? ""}`}
                value={`− ${formatInr(o.amounts.discount)}`}
              />
            )}
            <Row label="Taxable value" value={formatInr(o.amounts.taxable)} />
            {o.amounts.igst > 0 ? (
              <Row label="IGST" value={formatInr(o.amounts.igst)} />
            ) : (
              <>
                <Row label="CGST" value={formatInr(o.amounts.cgst)} />
                <Row label="SGST" value={formatInr(o.amounts.sgst)} />
              </>
            )}
            <Row
              label="Shipping"
              value={
                o.amounts.shipping ? formatInr(o.amounts.shipping) : "Free"
              }
            />
          </dl>
          <div className="border-t border-secondary pt-gutter-sm flex items-baseline justify-between">
            <span className="font-headline text-headline-md text-on-secondary-container">
              {paid ? "Total Paid" : "Total"}
            </span>
            <span className="font-display text-display-lg-mobile text-on-secondary-container tabular-nums">
              {formatInr(o.amounts.total)}
            </span>
          </div>
          <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
            {status === "pending_payment" && (
              <button
                type="button"
                disabled
                className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-secondary text-on-secondary font-label text-label-lg disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <Icon name="lock" className="text-title-md" />
                Pay {formatInr(o.amounts.total)} (opens soon)
              </button>
            )}
            <Link
              href="/products"
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90"
            >
              <Icon name="storefront" className="text-title-md" />
              Continue Shopping
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-gutter-md">
      <dt>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}
