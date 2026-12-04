import { Suspense } from "react";
import AdminLoading from "@/app/admin/loading";
import CouponForm from "@/components/admin/CouponForm";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import { saveCoupon } from "../actions";
import { EMPTY_COUPON, getCouponOptions } from "../data";

export const metadata = { title: "Add Coupon" };

export default function NewCouponPage() {
  return (
    <>
      <PageHeader
        title="Add Coupon"
        crumbs={[
          { label: "Coupons", href: "/admin/coupons" },
          { label: "Add" },
        ]}
      />
      <Suspense fallback={<AdminLoading />}>
        <NewCouponForm />
      </Suspense>
    </>
  );
}

async function NewCouponForm() {
  await requireAdmin("/admin/coupons/new");
  await connectDB();
  return (
    <CouponForm
      action={saveCoupon.bind(null, null)}
      initial={EMPTY_COUPON}
      options={await getCouponOptions()}
      usedCount={0}
      submitLabel="Add Coupon"
    />
  );
}
