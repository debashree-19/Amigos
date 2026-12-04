import Link from "next/link";
import { Suspense } from "react";
import AdminLoading from "@/app/admin/loading";
import { Badge, Card, table } from "@/components/admin/ui";
import Icon from "@/components/ui/Icon";
import { requireAdmin } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import { formatDate, formatInr } from "@/lib/format";
import { PAID_STATUSES, STATUS_INFO } from "@/lib/order-status";
import Category from "@/models/Category";
import Order from "@/models/Order";
import Product from "@/models/Product";
import User from "@/models/User";

export const metadata = { title: "Dashboard" };

const LOW_STOCK = 2;

export default function AdminDashboard() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Dashboard />
    </Suspense>
  );
}

// Reads the session and database, so it streams in behind the fallback.
async function Dashboard() {
  const admin = await requireAdmin("/admin");
  await connectDB();

  const [
    users,
    orders,
    products,
    visibleProducts,
    categories,
    revenue,
    recentOrders,
    lowStock,
  ] = await Promise.all([
    User.countDocuments({ role: "user" }),
    Order.countDocuments({ status: { $in: PAID_STATUSES } }),
    Product.countDocuments(),
    Product.countDocuments({ isEnabled: true, isPurchasable: true }),
    Category.countDocuments(),
    Order.aggregate([
      { $match: { status: { $in: PAID_STATUSES } } },
      { $group: { _id: null, total: { $sum: "$amounts.total" } } },
    ]),
    Order.find({ status: { $nin: ["pending_payment", "expired"] } })
      .sort({ createdAt: -1 })
      .limit(6)
      .select("orderNumber email amounts.total status createdAt")
      .lean(),
    Product.aggregate([
      { $match: { isEnabled: true } },
      { $unwind: "$variants" },
      {
        $match: {
          "variants.isEnabled": true,
          "variants.price": { $gt: 0 },
          "variants.stock": { $lte: LOW_STOCK },
        },
      },
      { $sort: { "variants.stock": 1, title: 1 } },
      { $limit: 8 },
      {
        $project: { title: 1, sku: "$variants.sku", stock: "$variants.stock" },
      },
    ]),
  ]);

  const stats = [
    { label: "Total Users", value: users, icon: "group", href: "/admin/users" },
    {
      label: "Paid Orders",
      value: orders,
      icon: "shopping_bag",
      href: "/admin/orders",
    },
    {
      label: "Products",
      value: products,
      note: `${visibleProducts} on sale`,
      icon: "inventory_2",
      href: "/admin/products",
    },
    {
      label: "Categories",
      value: categories,
      icon: "category",
      href: "/admin/categories",
    },
    {
      label: "Revenue",
      value: formatInr(revenue[0]?.total ?? 0),
      icon: "payments",
      href: "/admin/orders",
    },
  ];

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className="rounded-lg bg-primary text-on-primary p-gutter-xl flex flex-col gap-gutter-sm">
        <h1 className="font-headline text-headline-lg">
          Welcome, {admin.name}
        </h1>
        <p className="font-body text-body-md text-on-primary/80 max-w-2xl">
          Here is what is happening in your store. Products are imported
          disabled: add a price and images, then switch them on to put them on
          sale.
        </p>
        <div className="mt-gutter-sm">
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded bg-secondary text-on-secondary font-label text-label-lg uppercase tracking-wide hover:opacity-90"
          >
            <Icon name="add" className="text-title-lg" />
            Add Product
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-gutter-md">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="rounded-md border border-outline-variant bg-surface p-gutter-lg flex items-center gap-gutter-md hover:border-secondary transition-colors"
          >
            <span className="w-12 h-12 rounded-full bg-primary-container text-primary flex items-center justify-center shrink-0">
              <Icon name={s.icon} className="text-headline-md" />
            </span>
            <span className="flex flex-col min-w-0">
              <span className="font-label text-label-lg text-on-surface-variant">
                {s.label}
              </span>
              <span className="font-headline text-headline-md text-on-surface truncate">
                {s.value}
              </span>
              {s.note && (
                <span className="font-body text-body-sm text-on-surface-variant">
                  {s.note}
                </span>
              )}
            </span>
          </Link>
        ))}
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-gutter-lg">
        <Card className="xl:col-span-2 overflow-hidden">
          <h2 className="font-title text-title-lg text-on-surface px-gutter-lg py-gutter-md">
            Recent Orders
          </h2>
          {recentOrders.length === 0 ? (
            <p className="px-gutter-lg pb-gutter-lg font-body text-body-md text-on-surface-variant">
              No orders yet.
            </p>
          ) : (
            <div className={table.wrap}>
              <table className={table.table}>
                <thead className={table.thead}>
                  <tr>
                    <th className={table.th}>Order</th>
                    <th className={table.th}>Customer</th>
                    <th className={table.th}>Total</th>
                    <th className={table.th}>Status</th>
                    <th className={table.th}>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((o) => (
                    <tr key={String(o._id)} className={table.tr}>
                      <td className={`${table.td} font-mono text-mono-md`}>
                        <Link
                          href={`/admin/orders/${o._id}`}
                          className="text-primary hover:text-secondary"
                        >
                          {o.orderNumber}
                        </Link>
                      </td>
                      <td className={table.td}>{o.email}</td>
                      <td className={table.td}>
                        {formatInr(o.amounts?.total)}
                      </td>
                      <td className={table.td}>
                        <Badge tone={STATUS_INFO[o.status].tone}>
                          {STATUS_INFO[o.status].label}
                        </Badge>
                      </td>
                      <td className={table.td}>{formatDate(o.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card className="overflow-hidden">
          <h2 className="font-title text-title-lg text-on-surface px-gutter-lg py-gutter-md">
            Low Stock
          </h2>
          {lowStock.length === 0 ? (
            <p className="px-gutter-lg pb-gutter-lg font-body text-body-md text-on-surface-variant">
              No models on sale are at {LOW_STOCK} or fewer units.
            </p>
          ) : (
            <ul>
              {lowStock.map((p) => (
                <li
                  key={`${p._id}-${p.sku}`}
                  className="flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-sm border-t border-outline-variant"
                >
                  <Link
                    href={`/admin/products/${p._id}/edit`}
                    className="min-w-0 hover:text-secondary"
                  >
                    <span className="block font-mono text-mono-md truncate">
                      {p.sku}
                    </span>
                    <span className="block font-body text-body-sm text-on-surface-variant truncate">
                      {p.title}
                    </span>
                  </Link>
                  <Badge tone={p.stock === 0 ? "danger" : "warning"}>
                    {p.stock === 0 ? "Out of stock" : `${p.stock} left`}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
