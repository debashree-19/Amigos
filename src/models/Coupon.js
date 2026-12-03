import mongoose, { Schema } from "mongoose";
import { paise } from "./shared.js";

const CouponSchema = new Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    description: { type: String, trim: true },
    type: { type: String, enum: ["percent", "fixed"], required: true },
    // Percent (1–100) for "percent", paise for "fixed".
    value: { type: Number, required: true, min: 1 },
    maxDiscount: { ...paise, default: null }, // cap for percent coupons
    minOrderValue: { ...paise, default: 0 },
    startsAt: { type: Date, default: null },
    expiresAt: { type: Date, default: null },
    usageLimit: { type: Number, default: null, min: 1 }, // null = unlimited
    perUserLimit: { type: Number, default: 1, min: 1 },
    usedCount: { type: Number, default: 0, min: 0 },
    appliesTo: {
      type: String,
      enum: ["all", "categories", "brands", "products"],
      default: "all",
    },
    categories: [{ type: Schema.Types.ObjectId, ref: "Category" }],
    brands: [{ type: Schema.Types.ObjectId, ref: "Brand" }],
    products: [{ type: Schema.Types.ObjectId, ref: "Product" }],
    firstOrderOnly: { type: Boolean, default: false },
    isEnabled: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export default mongoose.models.Coupon || mongoose.model("Coupon", CouponSchema);
