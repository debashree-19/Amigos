import mongoose, { Schema } from "mongoose";
import { paise } from "./shared.js";

export const ORDER_STATUSES = [
  "pending_payment",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
  "expired",
];

const AddressSchema = new Schema(
  {
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    line1: { type: String, required: true },
    line2: String,
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
  },
  { _id: false },
);

// A snapshot of what was bought, so later product edits don't change past orders.
const OrderItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    sku: { type: String, required: true },
    title: { type: String, required: true },
    image: String,
    unitPrice: { ...paise, required: true },
    qty: { type: Number, required: true, min: 1 },
    gstRate: { type: Number, required: true },
    hsn: String,
    lineTotal: { ...paise, required: true },
  },
  { _id: false },
);

const OrderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    email: { type: String, required: true },
    items: { type: [OrderItemSchema], validate: (v) => v.length > 0 },
    shippingAddress: { type: AddressSchema, required: true },
    billing: {
      company: String,
      gstin: String,
      address: AddressSchema, // empty = same as shipping
    },
    amounts: {
      subtotal: { ...paise, required: true },
      discount: { ...paise, default: 0 },
      taxable: { ...paise, required: true },
      cgst: { ...paise, default: 0 },
      sgst: { ...paise, default: 0 },
      igst: { ...paise, default: 0 },
      shipping: { ...paise, default: 0 },
      total: { ...paise, required: true },
    },
    coupon: {
      code: String,
      type: { type: String, enum: ["percent", "fixed"] },
      value: Number,
      discount: paise,
    },
    payment: {
      razorpayOrderId: { type: String, index: true },
      razorpayPaymentId: String,
      status: {
        type: String,
        enum: ["created", "captured", "failed", "refunded"],
        default: "created",
      },
      method: String,
    },
    status: {
      type: String,
      enum: ORDER_STATUSES,
      default: "pending_payment",
      index: true,
    },
    statusHistory: [
      {
        _id: false,
        status: { type: String, enum: ORDER_STATUSES },
        note: String,
        at: { type: Date, default: Date.now },
        by: { type: Schema.Types.ObjectId, ref: "User" },
      },
    ],
    // Set when something needs an admin's attention, e.g. stock ran out before payment captured.
    attention: { reason: String, at: Date },
    invoiceNumber: { type: String, unique: true, sparse: true },
    expiresAt: Date, // unpaid orders past this are expired
  },
  { timestamps: true },
);

OrderSchema.index({ createdAt: -1 });

export default mongoose.models.Order || mongoose.model("Order", OrderSchema);
