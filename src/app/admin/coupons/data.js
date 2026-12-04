import { toIstInput } from "@/lib/ist-time";
import { paiseToRupees } from "@/lib/money";
import Product from "@/models/Product";
import { getBrandOptions, getCategoryOptions } from "../products/data";

// What a coupon can be limited to, for the form's pickers.
export async function getCouponOptions() {
  const [categories, brands, products] = await Promise.all([
    getCategoryOptions(),
    getBrandOptions(),
    Product.find().sort({ title: 1 }).select("title").lean(),
  ]);
  return {
    categories: categories.map((c) => ({
      id: c.id,
      label: c.name,
      level: c.level,
    })),
    brands: brands.map((b) => ({ id: b.id, label: b.name })),
    products: products.map((p) => ({ id: String(p._id), label: p.title })),
  };
}

export const EMPTY_COUPON = {
  code: "",
  description: "",
  type: "percent",
  value: "",
  maxDiscount: "",
  minOrderValue: "",
  startsAt: "",
  expiresAt: "",
  usageLimit: "",
  perUserLimit: "1",
  appliesTo: "all",
  categories: [],
  brands: [],
  products: [],
  firstOrderOnly: false,
  isEnabled: true,
};

// A saved coupon as the form's text values.
export function toFormValues(c) {
  return {
    code: c.code,
    description: c.description ?? "",
    type: c.type,
    value: c.type === "fixed" ? paiseToRupees(c.value) : String(c.value),
    maxDiscount: paiseToRupees(c.maxDiscount),
    minOrderValue: c.minOrderValue ? paiseToRupees(c.minOrderValue) : "",
    startsAt: toIstInput(c.startsAt),
    expiresAt: toIstInput(c.expiresAt),
    usageLimit: c.usageLimit == null ? "" : String(c.usageLimit),
    perUserLimit: String(c.perUserLimit ?? 1),
    appliesTo: c.appliesTo,
    categories: (c.categories ?? []).map(String),
    brands: (c.brands ?? []).map(String),
    products: (c.products ?? []).map(String),
    firstOrderOnly: Boolean(c.firstOrderOnly),
    isEnabled: c.isEnabled,
  };
}
