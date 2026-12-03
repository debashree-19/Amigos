import mongoose, { Schema } from "mongoose";
import { paise } from "./shared.js";

// One row per paid order that used a coupon. Enforces per-user limits.
const CouponRedemptionSchema = new Schema(
  {
    coupon: { type: Schema.Types.ObjectId, ref: "Coupon", required: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    order: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      unique: true,
    },
    discount: { ...paise, required: true },
  },
  { timestamps: true },
);

CouponRedemptionSchema.index({ coupon: 1, user: 1 });

export default mongoose.models.CouponRedemption ||
  mongoose.model("CouponRedemption", CouponRedemptionSchema);
