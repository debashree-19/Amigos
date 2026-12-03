import { Schema } from "mongoose";

// An image stored in Cloudinary; publicId is kept so the asset can be deleted.
export const ImageSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    alt: { type: String, trim: true },
  },
  { _id: false },
);

// Money is always stored as whole paise (₹1 = 100) to avoid floating-point errors.
export const paise = {
  type: Number,
  min: 0,
  validate: {
    validator: (v) => v == null || Number.isInteger(v),
    message: "Amount must be whole paise",
  },
};
