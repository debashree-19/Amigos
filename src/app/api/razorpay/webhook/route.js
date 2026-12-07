import { connectDB } from "@/lib/db";
import { markOrderPaid } from "@/lib/payments";
import { verifyWebhookSignature } from "@/lib/razorpay";
import Order from "@/models/Order";

// Razorpay calls this when a payment is captured, so an order is still marked
// paid if the customer closed the tab after paying. In the Razorpay dashboard
// (Settings → Webhooks) add  <site>/api/razorpay/webhook  with the event
// "payment.captured" and the same secret as RAZORPAY_WEBHOOK_SECRET.
export async function POST(request) {
  const raw = await request.text();
  if (!verifyWebhookSignature(raw, request.headers.get("x-razorpay-signature")))
    return new Response("Invalid signature", { status: 400 });

  let event;
  try {
    event = JSON.parse(raw);
  } catch {
    return new Response("Bad request", { status: 400 });
  }
  const payment = event?.payload?.payment?.entity;
  if (event?.event === "payment.captured" && payment?.order_id) {
    await connectDB();
    const order = await Order.findOne({
      "payment.razorpayOrderId": payment.order_id,
    }).select("orderNumber");
    if (order)
      await markOrderPaid(order.orderNumber, {
        razorpayOrderId: payment.order_id,
        paymentId: payment.id,
        method: payment.method,
      });
  }
  return new Response("ok");
}
