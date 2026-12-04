import { notFound } from "next/navigation";
import { Suspense } from "react";
import AdminLoading from "@/app/admin/loading";
import CouponForm from "@/components/admin/CouponForm";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import { objectId } from "@/lib/validators/admin";
import Coupon from "@/models/Coupon";
import { saveCoupon } from "../../actions";
import { getCouponOptions, toFormValues } from "../../data";

export const metadata = { title: "Edit Coupon" };

export default function EditCouponPage({ params }) {
  return (
    <>
      <PageHeader
        title="Edit Coupon"
        crumbs={[
          { label: "Coupons", href: "/admin/coupons" },
          { label: "Edit" },
        ]}
      />
      <Suspense fallback={<AdminLoading />}>
        <EditCouponForm params={params} />
      </Suspense>
    </>
  );
}

async function EditCouponForm({ params }) {
  const { id } = await params;
  await requireAdmin(`/admin/coupons/${id}/edit`);
  if (!objectId.safeParse(id).success) notFound();
  await connectDB();
  const [coupon, options] = await Promise.all([
    Coupon.findById(id).lean(),
    getCouponOptions(),
  ]);
  if (!coupon) notFound();
  return (
    <CouponForm
      action={saveCoupon.bind(null, id)}
      initial={toFormValues(coupon)}
      options={options}
      usedCount={coupon.usedCount}
      submitLabel="Save Changes"
    />
  );
}
