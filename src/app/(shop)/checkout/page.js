import { Suspense } from "react";
import VerifyEmailNotice from "@/components/shop/account/VerifyEmailNotice";
import CheckoutForm from "@/components/shop/cart/CheckoutForm";
import CheckoutSteps from "@/components/shop/cart/CheckoutSteps";
import { requireUser } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import Order from "@/models/Order";

export const metadata = {
  title: "Checkout",
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <>
      <CheckoutSteps step={2} title="Checkout" />
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-page-margin py-section h-96" />
        }
      >
        <Checkout />
      </Suspense>
    </>
  );
}

async function Checkout() {
  const user = await requireUser("/checkout");
  if (!user.emailVerified) {
    return (
      <div className="max-w-3xl mx-auto px-page-margin py-section">
        <VerifyEmailNotice
          email={user.email}
          reason="Before you place an order, please confirm your email address, so your order confirmation and GST invoice reach you."
        />
      </div>
    );
  }
  // Start from the address on the customer's last order, if any.
  await connectDB();
  const last = await Order.findOne({ user: user.id })
    .sort({ createdAt: -1 })
    .select("shippingAddress billing")
    .lean();
  const a = last?.shippingAddress;
  const defaults = {
    fullName: a?.fullName ?? user.name,
    phone: a?.phone ?? user.phone,
    line1: a?.line1 ?? "",
    line2: a?.line2 ?? "",
    city: a?.city ?? "",
    state: a?.state ?? "",
    pincode: a?.pincode ?? "",
    company: last?.billing?.company ?? "",
    gstin: last?.billing?.gstin ?? "",
  };
  return <CheckoutForm defaults={defaults} email={user.email} />;
}
