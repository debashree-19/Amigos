"use server";

import { requireUser } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import { markOrderPaid } from "@/lib/payments";
import { hitRateLimit } from "@/lib/rate-limit";
import {
  createRazorpayOrder,
  razorpayConfigured,
  verifyPaymentSignature,
} from "@/lib/razorpay";
import Order from "@/models/Order";

async function ownOrder(orderNumber) {
  const user = await requireUser(`/order/${orderNumber}`);
  await connectDB();
  const order = await Order.findOne({ orderNumber });
  if (!order || String(order.user) !== user.id) return { user };
  return { user, order };
}

// Starts a payment for an unpaid order: returns what Razorpay Checkout needs.
export async function startPayment(orderNumber) {
  const { user, order } = await ownOrder(String(orderNumber));
  if (!order) return { error: "Order not found." };
  if (order.status !== "pending_payment")
    return { error: "This order can't be paid any more." };
  if (order.expiresAt && order.expiresAt <= new Date())
    return {
      error: "Payment time ran out for this order. Please place it again.",
    };
  if (!razorpayConfigured())
    return { error: "Online payment isn't available right now." };
  if (!hitRateLimit(`pay:${user.id}`, { limit: 15, windowMs: 600_000 }).allowed)
    return { error: "Too many attempts. Please wait a few minutes." };

  // One Razorpay order per shop order: opening the window again reuses it.
  let razorpayOrderId = order.payment?.razorpayOrderId;
  if (!razorpayOrderId) {
    const created = await createRazorpayOrder(
      order.amounts.total,
      order.orderNumber,
    );
    if (!created?.id)
      return { error: "Couldn't start the payment. Please try again." };
    razorpayOrderId = created.id;
    await Order.updateOne(
      { _id: order._id },
      { $set: { "payment.razorpayOrderId": razorpayOrderId } },
    );
  }

  return {
    keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    razorpayOrderId,
    amount: order.amounts.total,
    name: order.shippingAddress.fullName,
    email: order.email,
    phone: order.shippingAddress.phone,
  };
}

// Checks what Razorpay Checkout returned and marks the order paid.
export async function confirmPayment(orderNumber, response) {
  const { order } = await ownOrder(String(orderNumber));
  if (!order) return { error: "Order not found." };
  const orderId = String(response?.razorpay_order_id ?? "");
  const paymentId = String(response?.razorpay_payment_id ?? "");
  if (
    orderId !== order.payment?.razorpayOrderId ||
    !verifyPaymentSignature(
      orderId,
      paymentId,
      String(response?.razorpay_signature ?? ""),
    )
  )
    return { error: "We couldn't verify the payment." };
  await markOrderPaid(order.orderNumber, {
    razorpayOrderId: orderId,
    paymentId,
  });
  return { ok: true };
}
