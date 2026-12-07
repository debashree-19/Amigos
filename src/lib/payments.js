import { revalidateTag } from "next/cache";
import { PRODUCTS_TAG } from "@/lib/catalog";
import { connectDB } from "@/lib/db";
import { actionEmail, sendEmail, siteLink } from "@/lib/email";
import { formatInr } from "@/lib/format";
import Coupon from "@/models/Coupon";
import CouponRedemption from "@/models/CouponRedemption";
import Order from "@/models/Order";
import Product, { deriveVariantFields } from "@/models/Product";

async function flagAttention(orderNumber, reason) {
  await Order.updateOne(
    { orderNumber },
    { $set: { attention: { reason, at: new Date() } } },
  );
}

// Marks an order paid once Razorpay has confirmed the payment. Safe to call
// more than once (the browser and the webhook both call it): only the first
// call changes anything. Takes the stock and counts the coupon use.
export async function markOrderPaid(
  orderNumber,
  { razorpayOrderId, paymentId, method },
) {
  await connectDB();
  const now = new Date();
  const order = await Order.findOneAndUpdate(
    {
      orderNumber,
      status: { $in: ["pending_payment", "expired"] },
      "payment.razorpayOrderId": razorpayOrderId,
    },
    {
      $set: {
        status: "paid",
        "payment.razorpayPaymentId": paymentId,
        "payment.status": "captured",
        ...(method && { "payment.method": method }),
      },
      $push: { statusHistory: { status: "paid", at: now } },
    },
    { new: true },
  );
  if (!order) {
    // Already handled, or the order was cancelled while the customer paid.
    const existing = await Order.findOne({ orderNumber }).lean();
    if (existing && existing.status === "cancelled")
      await flagAttention(
        orderNumber,
        "Payment was received for an order that was cancelled. Refund it in Razorpay.",
      );
    return existing?.status === "paid" ? existing : null;
  }

  // Stock: take each item only if enough is left.
  const short = [];
  for (const item of order.items) {
    const res = await Product.updateOne(
      {
        _id: item.product,
        variants: { $elemMatch: { sku: item.sku, stock: { $gte: item.qty } } },
      },
      { $inc: { "variants.$.stock": -item.qty } },
    );
    if (res.modifiedCount === 0) short.push(item.sku);
  }
  const products = await Product.find({
    _id: { $in: order.items.map((i) => i.product) },
  }).select("variants");
  await Promise.all(
    products.map((p) =>
      Product.updateOne(
        { _id: p._id },
        { $set: deriveVariantFields(p.variants) },
      ),
    ),
  );
  revalidateTag(PRODUCTS_TAG, { expire: 0 });
  if (short.length)
    await flagAttention(
      orderNumber,
      `Paid, but stock ran short for: ${short.join(", ")}. Check availability with the customer.`,
    );

  // Coupon use counts only for a paid order, and only once.
  if (order.coupon?.code) {
    const coupon = await Coupon.findOne({ code: order.coupon.code });
    if (coupon) {
      try {
        await CouponRedemption.create({
          coupon: coupon._id,
          user: order.user,
          order: order._id,
          discount: order.coupon.discount ?? 0,
        });
        await Coupon.updateOne({ _id: coupon._id }, { $inc: { usedCount: 1 } });
      } catch (err) {
        if (err?.code !== 11000) console.error("Coupon redemption failed", err);
      }
    }
  }

  await sendOrderEmail(order);
  return order;
}

async function sendOrderEmail(order) {
  try {
    const lines = order.items
      .map((i) => `${i.title} (${i.sku}) × ${i.qty}`)
      .join("; ");
    await sendEmail({
      to: order.email,
      subject: `Order ${order.orderNumber} confirmed`,
      ...actionEmail({
        name: order.shippingAddress.fullName,
        intro: `Thank you for your order. We have received your payment of ${formatInr(order.amounts.total)} for order ${order.orderNumber}: ${lines}.`,
        button: "View Order",
        url: siteLink(`/order/${order.orderNumber}`),
        outro:
          "We will dispatch your order soon and keep you updated. Questions? Just reply to this email or contact us through our website.",
      }),
    });
  } catch (err) {
    console.error("Order email failed", err);
  }
}
