"use server";

import { refresh, updateTag } from "next/cache";
import { requireAdmin } from "@/lib/auth-guards";
import { PRODUCTS_TAG } from "@/lib/catalog";
import { connectDB } from "@/lib/db";
import { NEXT_STATUSES, PAID_STATUSES, STATUS_INFO } from "@/lib/order-status";
import { objectId } from "@/lib/validators/admin";
import Order from "@/models/Order";
import Product from "@/models/Product";

// Put a cancelled order's items back in stock. Returns the SKUs that could not
// be restocked because the product or model was deleted since.
async function restock(items) {
  const missing = [];
  for (const item of items) {
    const product = await Product.findById(item.product).select("variants");
    const variant = product?.variants.find((v) => v.sku === item.sku);
    if (!variant) {
      missing.push(item.sku);
      continue;
    }
    variant.stock += item.qty;
    await product.save(); // the save hook updates "in stock"
  }
  return missing;
}

// Change an order's status from the list or the order page. Bound with the id.
export async function updateOrderStatus(id, _prev, formData) {
  const admin = await requireAdmin();
  if (!objectId.safeParse(id).success) return { error: "Invalid order" };
  const status = String(formData.get("status") ?? "");
  const note = String(formData.get("note") ?? "")
    .trim()
    .slice(0, 500);

  await connectDB();
  const order = await Order.findById(id).select("status items");
  if (!order) return { error: "This order no longer exists." };
  if (!NEXT_STATUSES[order.status]?.includes(status))
    return {
      error: `A ${STATUS_INFO[order.status].label.toLowerCase()} order can't be marked ${STATUS_INFO[status]?.label.toLowerCase() ?? status}.`,
    };

  // Only if nobody changed it in the meantime (e.g. a payment just came in).
  const updated = await Order.findOneAndUpdate(
    { _id: id, status: order.status },
    {
      $set: { status },
      $push: {
        statusHistory: { status, note: note || undefined, by: admin.id },
      },
    },
  );
  if (!updated)
    return { error: "This order was just updated. Reload and try again." };

  if (status === "cancelled" && PAID_STATUSES.includes(order.status)) {
    const missing = await restock(order.items);
    if (missing.length)
      await Order.updateOne(
        { _id: id },
        {
          $set: {
            attention: {
              reason: `Stock not restored for ${missing.join(", ")} (model deleted).`,
              at: new Date(),
            },
          },
        },
      );
    updateTag(PRODUCTS_TAG);
  }
  refresh();
  return { ok: true };
}
