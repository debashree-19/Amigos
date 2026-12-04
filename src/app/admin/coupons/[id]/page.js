import { notFound } from "next/navigation";
import { Suspense } from "react";
import AdminLoading from "@/app/admin/loading";
import {
  Badge,
  Card,
  PageHeader,
  PrimaryLink,
  table,
} from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import { formatDate, formatInr } from "@/lib/format";
import { objectId } from "@/lib/validators/admin";
import Coupon from "@/models/Coupon";
import CouponRedemption from "@/models/CouponRedemption";
import "@/models/Order";
import "@/models/User";
import { couponStatus, describeDiscount } from "../status";

export const metadata = { title: "Coupon Usage" };

export default function CouponUsagePage({ params }) {
  return (
    <>
      <PageHeader
        title="Coupon Usage"
        crumbs={[
          { label: "Coupons", href: "/admin/coupons" },
          { label: "Usage" },
        ]}
      />
      <Suspense fallback={<AdminLoading />}>
        <Usage params={params} />
      </Suspense>
    </>
  );
}

async function Usage({ params }) {
  const { id } = await params;
  await requireAdmin(`/admin/coupons/${id}`);
  if (!objectId.safeParse(id).success) notFound();
  await connectDB();
  const coupon = await Coupon.findById(id).lean();
  if (!coupon) notFound();
  const uses = await CouponRedemption.find({ coupon: id })
    .sort({ createdAt: -1 })
    .populate("order", "orderNumber amounts.total")
    .populate("user", "name email")
    .lean();
  const totalDiscount = uses.reduce((n, u) => n + u.discount, 0);
  const status = couponStatus(coupon);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <Card className="p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <p className="font-mono text-headline-md font-semibold text-primary">
            {coupon.code}
          </p>
          <p className="font-body text-body-md text-on-surface-variant">
            {describeDiscount(coupon)}
            {coupon.description ? ` · ${coupon.description}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-lg">
          <Badge tone={status.tone}>{status.label}</Badge>
          <div>
            <p className="font-label text-label-sm text-on-surface-variant">
              Used
            </p>
            <p className="font-title text-title-lg">
              {coupon.usedCount} / {coupon.usageLimit ?? "∞"}
            </p>
          </div>
          <div>
            <p className="font-label text-label-sm text-on-surface-variant">
              Total discount given
            </p>
            <p className="font-title text-title-lg">
              {formatInr(totalDiscount)}
            </p>
          </div>
          <PrimaryLink href={`/admin/coupons/${id}/edit`} icon="edit">
            Edit
          </PrimaryLink>
        </div>
      </Card>

      <Card className="overflow-hidden">
        <div className={table.wrap}>
          <table className={table.table}>
            <thead className={table.thead}>
              <tr>
                <th className={table.th}>Order</th>
                <th className={table.th}>Customer</th>
                <th className={table.th}>Order total</th>
                <th className={table.th}>Discount</th>
                <th className={table.th}>Date</th>
              </tr>
            </thead>
            <tbody>
              {uses.map((u) => (
                <tr key={String(u._id)} className={table.tr}>
                  <td className={`${table.td} font-mono text-mono-md`}>
                    {u.order?.orderNumber ?? "—"}
                  </td>
                  <td className={table.td}>
                    {u.user?.name ?? "Deleted user"}
                    {u.user?.email && (
                      <span className="block font-body text-body-sm text-on-surface-variant">
                        {u.user.email}
                      </span>
                    )}
                  </td>
                  <td className={table.td}>
                    {formatInr(u.order?.amounts?.total)}
                  </td>
                  <td className={table.td}>{formatInr(u.discount)}</td>
                  <td className={table.td}>{formatDate(u.createdAt)}</td>
                </tr>
              ))}
              {uses.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="px-gutter-md py-gutter-xl text-center text-on-surface-variant"
                  >
                    Not used in any paid order yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
