import { createHmac, timingSafeEqual } from "node:crypto";

// Razorpay over its HTTPS API (no package needed). Keys come from .env.local:
// RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET (server only), NEXT_PUBLIC_RAZORPAY_KEY_ID
// (same as the key id, for the browser) and RAZORPAY_WEBHOOK_SECRET (optional,
// for the backup webhook).

export function razorpayConfigured() {
  return Boolean(
    process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET,
  );
}

// Creates a Razorpay order for `amount` paise. `orderNumber` is kept as the
// receipt so it can be found in the Razorpay dashboard.
export async function createRazorpayOrder(amount, orderNumber) {
  const auth = Buffer.from(
    `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`,
  ).toString("base64");
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount,
      currency: "INR",
      receipt: orderNumber,
      notes: { orderNumber },
    }),
  });
  if (!res.ok) {
    console.error(`Razorpay order failed: ${res.status} ${await res.text()}`);
    return null;
  }
  return res.json();
}

function sameHmac(secret, payload, signature) {
  if (!secret || !signature) return false;
  const expected = createHmac("sha256", secret).update(payload).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature));
  return a.length === b.length && timingSafeEqual(a, b);
}

// The signature Razorpay Checkout returns after a successful payment.
export function verifyPaymentSignature(orderId, paymentId, signature) {
  return sameHmac(
    process.env.RAZORPAY_KEY_SECRET,
    `${orderId}|${paymentId}`,
    signature,
  );
}

// The signature on a webhook call, over its raw body.
export function verifyWebhookSignature(rawBody, signature) {
  return sameHmac(process.env.RAZORPAY_WEBHOOK_SECRET, rawBody, signature);
}
