import Link from "next/link";
import { Suspense } from "react";
import BuyAgainButton from "@/components/shop/account/BuyAgainButton";
import VerifyEmailNotice from "@/components/shop/account/VerifyEmailNotice";
import Icon from "@/components/ui/Icon";
import { requireUser } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import { formatDate, formatInr } from "@/lib/format";
import { imageUrl } from "@/lib/image-url";
import { PAID_STATUSES } from "@/lib/order-status";
import Order from "@/models/Order";
import { logoutAction } from "../auth-actions";

export const metadata = { title: "My Account", robots: { index: false } };

const SHOWN = 50;

// Order statuses as customers see them.
const LABELS = {
  pending_payment: "Awaiting payment",
  paid: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
  expired: "Expired",
};
const IN_PROGRESS = ["paid", "processing", "shipped"];

const TABS = [
  { key: "all", label: "All", test: () => true },
  { key: "active", label: "In Progress", test: (s) => IN_PROGRESS.includes(s) },
  { key: "delivered", label: "Delivered", test: (s) => s === "delivered" },
];

export default function AccountPage({ searchParams }) {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-page-margin py-section h-96" />
      }
    >
      <Account searchParams={searchParams} />
    </Suspense>
  );
}

async function Account({ searchParams }) {
  const user = await requireUser("/account");
  const { tab: tabParam } = await searchParams;
  const tab = TABS.find((t) => t.key === tabParam) ?? TABS[0];

  await connectDB();
  const now = new Date();
  const orders = (
    await Order.find({ user: user.id })
      .sort({ createdAt: -1 })
      .select(
        "orderNumber items amounts.total status statusHistory expiresAt createdAt shippingAddress billing",
      )
      .lean()
  ).map((o) => ({
    ...o,
    // Unpaid orders past their pay-by time show as expired.
    status:
      o.status === "pending_payment" && o.expiresAt && o.expiresAt <= now
        ? "expired"
        : o.status,
  }));
  const paidOrders = orders.filter(
    (o) => PAID_STATUSES.includes(o.status) || o.status === "refunded",
  );
  const spent = orders
    .filter((o) => PAID_STATUSES.includes(o.status))
    .reduce((s, o) => s + o.amounts.total, 0);
  const shown = orders.filter((o) => tab.test(o.status));
  const last = orders[0];
  const initials = user.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <>
      <section className="bg-primary text-on-primary border-b-4 border-secondary">
        <div className="max-w-7xl mx-auto px-page-margin py-gutter-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-center">
          <div className="lg:col-span-6 flex items-center gap-gutter-md min-w-0">
            <div
              aria-hidden="true"
              className="w-16 h-16 rounded-full bg-secondary text-on-secondary flex items-center justify-center font-display text-headline-lg shrink-0"
            >
              {initials}
            </div>
            <div className="flex flex-col gap-gutter-xs min-w-0">
              <span className="font-label text-label-sm text-primary-container uppercase">
                My Account
              </span>
              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-on-primary break-words">
                {user.name}
              </h1>
              <p className="font-body text-body-sm text-primary-container break-all">
                {user.email}
              </p>
            </div>
          </div>
          <dl className="lg:col-span-6 grid grid-cols-3 gap-gutter-md">
            <Kpi
              label="In Progress"
              value={
                orders.filter((o) => IN_PROGRESS.includes(o.status)).length
              }
              accent
            />
            <Kpi label="Orders" value={paidOrders.length} />
            <Kpi label="Total Spent" value={formatInr(spent)} />
          </dl>
        </div>
      </section>

      {!user.emailVerified && (
        <div className="max-w-7xl mx-auto px-page-margin pt-section">
          <VerifyEmailNotice
            email={user.email}
            reason="You'll need to verify it before placing an order."
          />
        </div>
      )}

      <section className="max-w-7xl mx-auto px-page-margin py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <div className="lg:col-span-8 flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <h2 className="font-headline text-headline-lg text-primary">
              Order History
            </h2>
            <nav
              aria-label="Filter orders"
              className="flex flex-wrap gap-gutter-xs"
            >
              {TABS.map((t) => (
                <Link
                  key={t.key}
                  href={t.key === "all" ? "/account" : `/account?tab=${t.key}`}
                  aria-current={t === tab ? "page" : undefined}
                  className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm ${
                    t === tab
                      ? "bg-secondary text-on-secondary"
                      : "border border-outline-variant bg-surface text-on-surface hover:border-secondary"
                  }`}
                >
                  {t.label} ({orders.filter((o) => t.test(o.status)).length})
                </Link>
              ))}
            </nav>
          </div>

          {shown.length === 0 && (
            <div className="rounded-md border border-outline-variant bg-surface-container-low p-gutter-lg flex flex-col items-start gap-gutter-sm">
              <p className="font-body text-body-md text-on-surface-variant">
                {orders.length
                  ? "No orders here."
                  : "You haven't placed any orders yet."}
              </p>
              {!orders.length && (
                <Link
                  href="/products"
                  className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90"
                >
                  Shop Instruments
                </Link>
              )}
            </div>
          )}

          {shown.slice(0, SHOWN).map((o) => (
            <OrderCard key={o.orderNumber} o={o} />
          ))}
          {shown.length > SHOWN && (
            <p className="font-body text-body-sm text-on-surface-variant">
              Showing your {SHOWN} most recent orders.
            </p>
          )}
        </div>

        <aside className="lg:col-span-4 flex flex-col gap-gutter-md">
          <div className="rounded-md bg-surface-container-low border border-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
            <h2 className="font-headline text-headline-md text-primary border-b border-outline-variant pb-gutter-xs">
              Profile
            </h2>
            <div className="flex flex-col gap-gutter-xs font-body text-body-sm text-on-surface-variant">
              <span className="font-title text-title-md text-on-surface">
                {user.name}
              </span>
              <span className="break-all">{user.email}</span>
              {user.phone && <span className="tabular-nums">{user.phone}</span>}
            </div>
            <form action={logoutAction}>
              <button
                type="submit"
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded border border-outline-variant bg-surface font-label text-label-lg text-on-surface hover:border-secondary hover:text-secondary"
              >
                <Icon name="logout" className="text-title-md" />
                Logout
              </button>
            </form>
          </div>
          {last && (
            <div className="rounded-md bg-surface border border-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-primary border-b border-outline-variant pb-gutter-xs">
                Billing &amp; Address
              </h2>
              <div className="flex flex-col gap-gutter-xs font-body text-body-sm text-on-surface-variant">
                <span className="font-title text-title-md text-on-surface">
                  {last.shippingAddress.fullName}
                </span>
                {last.billing?.company && <span>{last.billing.company}</span>}
                <span>
                  {last.shippingAddress.line1}
                  {last.shippingAddress.line2
                    ? `, ${last.shippingAddress.line2}`
                    : ""}
                  , {last.shippingAddress.city} - {last.shippingAddress.pincode}
                  , {last.shippingAddress.state}
                </span>
                {last.billing?.gstin && (
                  <span className="font-mono text-label-lg text-primary">
                    GSTIN: {last.billing.gstin}
                  </span>
                )}
                <span className="tabular-nums">
                  {last.shippingAddress.phone}
                </span>
              </div>
              <p className="font-body text-body-sm text-on-surface-variant">
                From your last order. You can change it at checkout.
              </p>
            </div>
          )}
        </aside>
      </section>
    </>
  );
}

function Kpi({ label, value, accent }) {
  return (
    <div className="rounded-md bg-surface text-on-surface p-gutter-md flex flex-col gap-gutter-xs min-w-0">
      <dt className="font-label text-label-sm text-on-surface-variant">
        {label}
      </dt>
      <dd
        className={`font-display text-title-lg sm:text-headline-lg tabular-nums truncate ${accent ? "text-secondary" : "text-primary"}`}
      >
        {value}
      </dd>
    </div>
  );
}

function OrderCard({ o }) {
  const active =
    IN_PROGRESS.includes(o.status) || o.status === "pending_payment";
  const count = o.items.reduce((s, i) => s + i.qty, 0);
  const title =
    o.items.length === 1
      ? o.items[0].title
      : o.items.length === 2
        ? `${o.items[0].title} + ${o.items[1].title}`
        : `${o.items[0].title} and ${o.items.length - 1} more`;
  const deliveredAt =
    o.status === "delivered" &&
    o.statusHistory.find((h) => h.status === "delivered")?.at;

  return (
    <article
      className={`rounded-md p-gutter-lg flex flex-col gap-gutter-md ${
        active
          ? "bg-secondary-container border-2 border-secondary"
          : "bg-surface border border-outline-variant"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="font-mono text-label-lg text-primary">
            #{o.orderNumber}
          </span>
          <span
            className={`px-gutter-sm py-0.5 rounded-full font-label text-label-sm ${
              active
                ? "bg-tertiary text-on-tertiary"
                : o.status === "delivered"
                  ? "bg-primary-container text-on-primary-container"
                  : "bg-surface-container-high text-on-surface-variant"
            }`}
          >
            {LABELS[o.status]}
          </span>
        </div>
        <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
          {deliveredAt
            ? `Delivered ${formatDate(deliveredAt)}`
            : `Placed ${formatDate(o.createdAt)}`}
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-md items-center">
        <div className="md:col-span-8 flex items-center gap-gutter-md min-w-0">
          <div className="flex -space-x-3 shrink-0">
            {o.items.slice(0, 3).map((i) => (
              <div
                key={i.sku}
                className="w-14 h-14 rounded bg-surface border border-outline-variant p-1 flex items-center justify-center"
              >
                {i.image ? (
                  // biome-ignore lint/performance/noImgElement: Cloudinary-resized thumbnail
                  <img
                    src={imageUrl(i.image, 120)}
                    alt=""
                    className="max-h-full max-w-full object-contain"
                  />
                ) : (
                  <Icon name="image" className="text-title-lg text-outline" />
                )}
              </div>
            ))}
          </div>
          <div className="flex flex-col min-w-0">
            <h3 className="font-title text-title-md text-on-surface">
              {title}
            </h3>
            <span className="font-body text-body-sm text-on-surface-variant">
              {count} {count === 1 ? "item" : "items"}
            </span>
          </div>
        </div>
        <div className="md:col-span-4 flex flex-wrap md:flex-col md:items-end items-center justify-between gap-gutter-xs">
          <span className="font-title text-title-lg text-secondary tabular-nums">
            {formatInr(o.amounts.total)}
          </span>
          <div className="flex flex-wrap gap-gutter-xs md:justify-end">
            <Link
              href={`/order/${o.orderNumber}`}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-secondary text-on-secondary font-label text-label-sm hover:opacity-90"
            >
              {o.status === "pending_payment" ? "View & Pay" : "View Order"}
            </Link>
            {o.status === "delivered" && (
              <BuyAgainButton
                items={o.items.map((i) => ({
                  productId: String(i.product),
                  sku: i.sku,
                  qty: i.qty,
                }))}
              />
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
