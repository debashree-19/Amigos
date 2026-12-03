import mongoose, { Schema } from "mongoose";
import { ImageSchema } from "./shared.js";

const BrandSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    logo: ImageSchema,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export default mongoose.models.Brand || mongoose.model("Brand", BrandSchema);
