"use server";

import { z } from "zod";
import { requireUser } from "@/lib/auth-guards";
import { MAX_CART_LINES, priceCart } from "@/lib/cart";
import { INDIAN_STATES } from "@/lib/india";
import { hitRateLimit } from "@/lib/rate-limit";
import { fieldErrors } from "@/lib/validators/auth";
import { nextSequence } from "@/models/Counter";
import Order from "@/models/Order";

const PAY_WITHIN_MINUTES = 30;

const text = (label, max) =>
  z.string().trim().min(1, `Enter ${label}`).max(max, `${label} is too long`);

const CheckoutSchema = z.object({
  fullName: text("the full name", 80),
  phone: z
    .string()
    .trim()
    .regex(
      /^(\+91[\s-]?)?[6-9]\d{9}$/,
      "Enter a valid 10-digit Indian mobile number",
    ),
  line1: text("the address", 150),
  line2: z.string().trim().max(150, "Address line 2 is too long"),
  city: text("the city", 60),
  state: z.enum(INDIAN_STATES, "Choose the state"),
  pincode: z
    .string()
    .trim()
    .regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit PIN code"),
  company: z.string().trim().max(120, "Company name is too long"),
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .regex(
      /^(\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z])?$/,
      "Enter a valid 15-character GSTIN, or leave it empty",
    ),
});

const CartSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().max(40),
        sku: z.string().max(80),
        qty: z.number().int().min(1).max(999),
      }),
    )
    .min(1)
    .max(MAX_CART_LINES),
  coupon: z.string().max(40).default(""),
});

// Creates the order, waiting for payment. Prices, stock and the coupon are all
// checked again here; stock and the coupon are only taken once payment succeeds.
export async function placeOrder(_prev, formData) {
  const user = await requireUser("/checkout");
  if (!user.emailVerified)
    return { error: "Please verify your email before placing an order." };
  const values = Object.fromEntries(
    Object.keys(CheckoutSchema.shape).map((k) => [
      k,
      String(formData.get(k) ?? ""),
    ]),
  );
  const parsed = CheckoutSchema.safeParse(values);
  if (!parsed.success) return { fields: fieldErrors(parsed.error) };
  const d = parsed.data;

  let cart;
  try {
    cart = CartSchema.parse(JSON.parse(String(formData.get("cart") ?? "")));
  } catch {
    return { error: "Your cart is empty." };
  }

  if (
    !hitRateLimit(`order:${user.id}`, { limit: 10, windowMs: 600_000 }).allowed
  )
    return { error: "Too many attempts. Please wait a few minutes." };

  const priced = await priceCart(cart.items, cart.coupon, user, {
    state: d.state,
  });
  if (priced.lines.some((l) => l.problem))
    return {
      error:
        "Some items in your cart changed (price, stock or availability). Please check your cart and try again.",
      cartChanged: true,
    };
  if (priced.coupon && !priced.coupon.ok)
    return {
      error: `Coupon ${priced.coupon.code}: ${priced.coupon.message} Remove it to continue.`,
    };

  const seq = await nextSequence("order");
  const orderNumber = `AMG${String(seq).padStart(6, "0")}`;
  const now = new Date();
  await Order.create({
    orderNumber,
    user: user.id,
    email: user.email,
    items: priced.lines.map((l) => ({
      product: l.productId,
      sku: l.sku,
      title: l.title,
      image: l.image ?? undefined,
      unitPrice: l.unitPrice,
      qty: l.qty,
      gstRate: l.gstRate,
      hsn: l.hsn || undefined,
      lineTotal: l.lineTotal,
    })),
    shippingAddress: {
      fullName: d.fullName,
      phone: d.phone,
      line1: d.line1,
      line2: d.line2 || undefined,
      city: d.city,
      state: d.state,
      pincode: d.pincode,
    },
    billing: {
      company: d.company || undefined,
      gstin: d.gstin || undefined,
    },
    amounts: {
      subtotal: priced.subtotal,
      discount: priced.discount,
      taxable: priced.taxable,
      cgst: priced.cgst,
      sgst: priced.sgst,
      igst: priced.igst,
      shipping: priced.shipping,
      total: priced.total,
    },
    coupon: priced.coupon
      ? {
          code: priced.coupon.code,
          type: priced.coupon.type,
          value: priced.coupon.value,
          discount: priced.discount,
        }
      : undefined,
    status: "pending_payment",
    statusHistory: [{ status: "pending_payment", at: now, by: user.id }],
    expiresAt: new Date(now.getTime() + PAY_WITHIN_MINUTES * 60_000),
  });

  return { orderNumber };
}
