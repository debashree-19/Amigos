import mongoose from "mongoose";
import { site } from "@/config/site";
import { connectDB } from "@/lib/db";
import { formatInr } from "@/lib/format";
import { MAX_LINE_QTY, orderTotals, shippingCharge } from "@/lib/pricing";
import {
  getStoreBrands,
  getStoreCategories,
  visibleMatch,
} from "@/lib/storefront";
import Coupon from "@/models/Coupon";
import CouponRedemption from "@/models/CouponRedemption";
import Order from "@/models/Order";
import Product from "@/models/Product";

export const MAX_CART_LINES = 50;

// Prices a cart from the database: live prices and stock, products no longer
// on sale flagged, and the coupon checked. `items`: [{ productId, sku, qty }].
// `user` (optional) lets per-customer coupon rules be checked; without it those
// are checked again at checkout. `state` (the delivery state, once known)
// splits GST into CGST+SGST (same state as the shop) or IGST.
export async function priceCart(
  items,
  couponCode,
  user = null,
  { state } = {},
) {
  await connectDB();
  const wanted = items
    .filter((i) => mongoose.isValidObjectId(i.productId))
    .slice(0, MAX_CART_LINES);
  const [visible, brands, categories] = await Promise.all([
    visibleMatch(),
    getStoreBrands(),
    getStoreCategories(),
  ]);
  const products = await Product.find({
    _id: { $in: wanted.map((i) => i.productId) },
    ...visible,
  })
    .select("title slug images variants brand category categoryTrail")
    .lean();
  const byId = new Map(products.map((p) => [String(p._id), p]));
  const brandName = new Map(brands.map((b) => [b.id, b.name]));
  const shownCats = new Set(categories.map((c) => c.id));

  const lines = wanted.map((item) => {
    const p = byId.get(item.productId);
    const v = p?.variants.find(
      (x) => x.sku === item.sku && x.isEnabled && x.price > 0,
    );
    const base = {
      productId: item.productId,
      sku: item.sku,
      qty: item.qty,
    };
    if (!p || !v) return { ...base, problem: "unavailable" };
    const stock = v.stock ?? 0;
    const qty = Math.max(
      1,
      Math.min(Number(item.qty) || 1, stock, MAX_LINE_QTY),
    );
    return {
      ...base,
      qty,
      title: p.title,
      slug: p.slug,
      image: p.images?.[0]?.url ?? null,
      brand: brandName.get(String(p.brand)) ?? "",
      brandId: String(p.brand),
      categoryTrail: (p.categoryTrail ?? [])
        .map(String)
        .filter((c) => shownCats.has(c)),
      unitPrice: v.price,
      gstRate: v.gstRate ?? 18,
      hsn: v.hsn ?? "",
      maxQty: Math.min(stock, MAX_LINE_QTY),
      problem: stock === 0 ? "out-of-stock" : qty < item.qty ? "reduced" : null,
    };
  });

  const sellable = lines.filter(
    (l) => l.problem !== "unavailable" && l.problem !== "out-of-stock",
  );
  const subtotal = sellable.reduce((s, l) => s + l.unitPrice * l.qty, 0);
  const coupon = couponCode
    ? await checkCoupon(couponCode, sellable, subtotal, user)
    : null;
  const interState = state ? state !== site.address.state : null;
  const totals = orderTotals(
    sellable.map((l) => ({
      ...l,
      eligible: coupon?.ok ? coupon.applies(l) : false,
    })),
    { coupon: coupon?.ok ? coupon.doc : null, interState },
  );
  const shipping = shippingCharge(totals.total, site);

  return {
    lines: lines.map((l) => {
      const t = totals.lines.find(
        (x) => x.productId === l.productId && x.sku === l.sku,
      );
      const { brandId, categoryTrail, ...shown } = l;
      return t
        ? {
            ...shown,
            lineTotal: t.lineTotal,
            discount: t.discount,
            taxable: t.taxable,
            gst: t.gst,
          }
        : shown;
    }),
    coupon: coupon
      ? {
          code: coupon.code,
          ok: coupon.ok,
          message: coupon.message,
          ...(coupon.ok && { ...coupon.doc }),
        }
      : null,
    interState,
    subtotal: totals.subtotal,
    discount: totals.discount,
    taxable: totals.taxable,
    gst: totals.gst,
    cgst: totals.cgst,
    sgst: totals.sgst,
    igst: totals.igst,
    shipping,
    total: totals.total + shipping,
    count: sellable.reduce((s, l) => s + l.qty, 0),
  };
}

// Is `code` usable on these lines? Returns { ok, code, message, doc, applies }.
async function checkCoupon(rawCode, lines, subtotal, user) {
  const code = String(rawCode).trim().toUpperCase().slice(0, 40);
  const no = (message) => ({ ok: false, code, message });
  const c = await Coupon.findOne({ code }).lean();
  const now = new Date();
  if (!c || !c.isEnabled) return no("This code isn't valid.");
  if (c.startsAt && c.startsAt > now) return no("This code isn't active yet.");
  if (c.expiresAt && c.expiresAt <= now) return no("This code has expired.");
  if (c.usageLimit != null && c.usedCount >= c.usageLimit)
    return no("This code has been fully used.");
  if (subtotal < (c.minOrderValue ?? 0))
    return no(
      `This code needs an order of at least ${formatInr(c.minOrderValue)}. Add ${formatInr(c.minOrderValue - subtotal)} more to use it.`,
    );

  const ids = (list) => new Set((list ?? []).map(String));
  const cats = ids(c.categories);
  const brands = ids(c.brands);
  const products = ids(c.products);
  const applies = (l) =>
    c.appliesTo === "categories"
      ? l.categoryTrail.some((id) => cats.has(id))
      : c.appliesTo === "brands"
        ? brands.has(l.brandId)
        : c.appliesTo === "products"
          ? products.has(l.productId)
          : true;
  if (!lines.some(applies))
    return no("This code doesn't apply to the items in your cart.");

  if (user) {
    const used = await CouponRedemption.countDocuments({
      coupon: c._id,
      user: user.id,
    });
    if (used >= (c.perUserLimit ?? 1))
      return no("You've already used this code.");
    if (
      c.firstOrderOnly &&
      (await Order.exists({
        user: user.id,
        "payment.status": { $in: ["captured", "refunded"] },
      }))
    )
      return no("This code is only for your first order.");
  }

  return {
    ok: true,
    code,
    message: c.description || "Code applied.",
    doc: {
      type: c.type,
      value: c.value,
      maxDiscount: c.maxDiscount ?? null,
    },
    applies,
  };
}
