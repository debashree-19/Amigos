"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  confirmPayment,
  startPayment,
} from "@/app/(shop)/order/[orderNumber]/actions";
import Icon from "@/components/ui/Icon";
import { site } from "@/config/site";
import { clearCart } from "@/lib/cart-store";
import { formatInr } from "@/lib/format";

const SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

function loadCheckout() {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = SCRIPT;
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

// Opens Razorpay Checkout for an unpaid order. With `autoOpen` it opens by
// itself once (right after the order is placed). The order is marked paid on
// the server, after it has checked Razorpay's signature.
export default function PayButton({ orderNumber, total, autoOpen }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const opened = useRef(false);

  const pay = useCallback(async () => {
    setError("");
    setBusy(true);
    const [start, loaded] = await Promise.all([
      startPayment(orderNumber),
      loadCheckout(),
    ]);
    if (start.error || !loaded) {
      setError(start.error || "Couldn't load the payment window.");
      setBusy(false);
      return;
    }
    const checkout = new window.Razorpay({
      key: start.keyId,
      order_id: start.razorpayOrderId,
      amount: start.amount,
      currency: "INR",
      name: site.name,
      description: `Order ${orderNumber}`,
      prefill: { name: start.name, email: start.email, contact: start.phone },
      theme: { color: "#003740" },
      modal: { ondismiss: () => setBusy(false) },
      handler: async (response) => {
        const res = await confirmPayment(orderNumber, response);
        if (res.error) {
          setError(
            `${res.error} If money was deducted, it will be matched to your order shortly: contact us if it isn't.`,
          );
          setBusy(false);
          return;
        }
        clearCart();
        router.replace(`/order/${orderNumber}`);
        router.refresh();
      },
    });
    checkout.on("payment.failed", (r) => {
      setError(r?.error?.description || "The payment failed. Please retry.");
      setBusy(false);
    });
    checkout.open();
  }, [orderNumber, router]);

  useEffect(() => {
    if (autoOpen && !opened.current) {
      opened.current = true;
      pay();
    }
  }, [autoOpen, pay]);

  return (
    <div className="flex flex-col gap-gutter-xs">
      <button
        type="button"
        onClick={pay}
        disabled={busy}
        className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90 disabled:opacity-60"
      >
        <Icon name="lock" className="text-title-md" />
        {busy ? "Opening payment..." : `Pay ${formatInr(total)}`}
      </button>
      {error && (
        <p role="alert" className="font-body text-body-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}
