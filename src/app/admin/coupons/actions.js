"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import { fromIstInput } from "@/lib/ist-time";
import { parseRupees } from "@/lib/money";
import { objectId, parseJson } from "@/lib/validators/admin";
import { fieldErrors } from "@/lib/validators/auth";
import Brand from "@/models/Brand";
import Category from "@/models/Category";
import Coupon from "@/models/Coupon";
import CouponRedemption from "@/models/CouponRedemption";
import Order from "@/models/Order";
import Product from "@/models/Product";

const rupees = (label, { required = false } = {}) =>
  z.string().transform((s, ctx) => {
    const p = parseRupees(s);
    if (Number.isNaN(p)) {
      ctx.addIssue({
        code: "custom",
        message: `${label}: enter an amount like 500 or 499.50`,
      });
      return z.NEVER;
    }
    if (p === null && required) {
      ctx.addIssue({
        code: "custom",
        message: `Enter the ${label.toLowerCase()}`,
      });
      return z.NEVER;
    }
    return p;
  });

const count = (label) =>
  z
    .string()
    .trim()
    .transform((s, ctx) => {
      if (s === "") return null;
      if (!/^\d+$/.test(s) || Number(s) < 1) {
        ctx.addIssue({
          code: "custom",
          message: `${label}: enter a whole number of 1 or more`,
        });
        return z.NEVER;
      }
      return Number(s);
    });

const date = (label) =>
  z.string().transform((s, ctx) => {
    const d = fromIstInput(s);
    if (d && Number.isNaN(d.getTime())) {
      ctx.addIssue({
        code: "custom",
        message: `${label}: enter a valid date and time`,
      });
      return z.NEVER;
    }
    return d;
  });

const CouponInput = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(
        /^[A-Z0-9_-]{3,30}$/,
        "Use 3–30 letters, numbers, - or _ (no spaces)",
      ),
    description: z.string().trim().max(300),
    type: z.enum(["percent", "fixed"], "Choose a discount type"),
    value: z.string(),
    maxDiscount: rupees("Maximum discount"),
    minOrderValue: rupees("Minimum order value"),
    startsAt: date("Starts"),
    expiresAt: date("Expires"),
    usageLimit: count("Total uses"),
    perUserLimit: count("Uses per customer"),
    appliesTo: z.enum(["all", "categories", "brands", "products"]),
    categories: z.array(objectId).max(500),
    brands: z.array(objectId).max(50),
    products: z.array(objectId).max(2000),
    firstOrderOnly: z.boolean(),
    isEnabled: z.boolean(),
  })
  .transform((d) => ({
    ...d,
    // Percent: a whole number. Fixed: rupees, stored as paise.
    value: d.type === "percent" ? Number(d.value.trim()) : parseRupees(d.value),
    maxDiscount: d.type === "percent" ? d.maxDiscount : null,
    minOrderValue: d.minOrderValue ?? 0,
    perUserLimit: d.perUserLimit ?? 1,
    // Only the list that matches "Applies to" is kept.
    categories: d.appliesTo === "categories" ? d.categories : [],
    brands: d.appliesTo === "brands" ? d.brands : [],
    products: d.appliesTo === "products" ? d.products : [],
  }));

// Rules that depend on more than one field. Checked on the raw form values so
// they are reported together with the single-field errors, not after them.
function crossFieldErrors(v) {
  const errors = {};
  if (v.type === "percent") {
    const n = /^\d+$/.test(v.value.trim()) ? Number(v.value.trim()) : 0;
    if (n < 1 || n > 100)
      errors.value = "Enter a whole percentage from 1 to 100";
  } else if (v.type === "fixed" && !(parseRupees(v.value) >= 100)) {
    errors.value = "Enter an amount of at least ₹1, like 500";
  }
  const starts = fromIstInput(v.startsAt);
  const expires = fromIstInput(v.expiresAt);
  if (starts && expires && expires <= starts)
    errors.expiresAt = "Must be after the start";
  const list = v[v.appliesTo];
  if (v.appliesTo !== "all" && Array.isArray(list) && list.length === 0)
    errors.appliesTo = `Choose at least one of the ${v.appliesTo}`;
  return errors;
}

const ids = (value) => {
  const list = parseJson(value);
  return Array.isArray(list) ? [...new Set(list.map(String))] : list;
};

function readForm(formData) {
  const text = (k) => String(formData.get(k) ?? "");
  return {
    code: text("code"),
    description: text("description"),
    type: text("type"),
    value: text("value"),
    maxDiscount: text("maxDiscount"),
    minOrderValue: text("minOrderValue"),
    startsAt: text("startsAt"),
    expiresAt: text("expiresAt"),
    usageLimit: text("usageLimit"),
    perUserLimit: text("perUserLimit"),
    appliesTo: text("appliesTo"),
    categories: ids(formData.get("categories")),
    brands: ids(formData.get("brands")),
    products: ids(formData.get("products")),
    firstOrderOnly: formData.get("firstOrderOnly") === "on",
    isEnabled: formData.get("isEnabled") === "on",
  };
}

// Orders that carry this code: paid ones and ones still waiting for payment.
const ordersWithCode = (code) => Order.countDocuments({ "coupon.code": code });

// Create (id = null) or update a coupon. Bound with the id; used with useFormAction.
export async function saveCoupon(id, _prev, formData) {
  await requireAdmin();
  const values = readForm(formData);
  const fail = (errors, message = "Please fix the highlighted fields.") => ({
    errors,
    message,
    values,
  });

  const parsed = CouponInput.safeParse(values);
  const errors = {
    ...crossFieldErrors(values),
    ...(parsed.success ? {} : fieldErrors(parsed.error)),
  };
  if (Object.keys(errors).length) return fail(errors);
  const data = parsed.data;

  await connectDB();
  const existing = id ? await Coupon.findById(id) : null;
  if (id && !existing) return fail({}, "This coupon no longer exists.");

  // Checks against the database, all reported together.
  const dbErrors = {};
  if (existing && existing.code !== data.code) {
    const used = existing.usedCount + (await ordersWithCode(existing.code));
    if (used > 0)
      dbErrors.code =
        "This coupon has been used, so its code cannot change. Create a new coupon instead.";
  }
  if (
    !dbErrors.code &&
    (await Coupon.exists({ code: data.code, _id: { $ne: existing?._id } }))
  )
    dbErrors.code = "Another coupon already uses this code";
  if (
    existing &&
    data.usageLimit != null &&
    data.usageLimit < existing.usedCount
  )
    dbErrors.usageLimit = `Already used ${existing.usedCount} times; the limit cannot be lower than that`;
  // Every picked category, brand or product must still exist.
  const models = { categories: Category, brands: Brand, products: Product };
  if (data.appliesTo !== "all") {
    const picked = data[data.appliesTo];
    const found = await models[data.appliesTo].countDocuments({
      _id: { $in: picked },
    });
    if (found !== picked.length)
      dbErrors.appliesTo = `Some of the chosen ${data.appliesTo} no longer exist; please choose again`;
  }
  if (Object.keys(dbErrors).length) return fail(dbErrors);

  const doc = existing ?? new Coupon();
  doc.set(data);
  try {
    await doc.save();
  } catch (err) {
    if (err?.code === 11000)
      return fail({ code: "Another coupon already uses this code" });
    throw err;
  }
  redirect("/admin/coupons");
}

export async function toggleCouponEnabled(id) {
  await requireAdmin();
  if (!objectId.safeParse(id).success) return { error: "Invalid coupon" };
  await connectDB();
  const coupon = await Coupon.findById(id).select("isEnabled");
  if (!coupon) return { error: "This coupon no longer exists." };
  coupon.isEnabled = !coupon.isEnabled;
  await coupon.save();
  refresh();
}

// Only a coupon that was never used can be deleted; the rest are switched off,
// so orders and usage history keep pointing at it.
export async function deleteCoupon(id) {
  await requireAdmin();
  if (!objectId.safeParse(id).success) return { error: "Invalid coupon" };
  await connectDB();
  const coupon = await Coupon.findById(id).select("code usedCount");
  if (!coupon) return { error: "This coupon no longer exists." };
  const [redemptions, orders] = await Promise.all([
    CouponRedemption.countDocuments({ coupon: id }),
    ordersWithCode(coupon.code),
  ]);
  if (coupon.usedCount > 0 || redemptions > 0 || orders > 0)
    return {
      error:
        "This coupon has been used, so it can't be deleted. Switch it off instead.",
    };
  await coupon.deleteOne();
  refresh();
}
