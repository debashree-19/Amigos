import mongoose, { Schema } from "mongoose";
import { ImageSchema } from "./shared.js";

// Admin-editable content pages: about, contact, chamber.
const PageSchema = new Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    title: { type: String, required: true, trim: true },
    content: { type: String, default: "" },
    images: [ImageSchema],
  },
  { timestamps: true },
);

export default mongoose.models.Page || mongoose.model("Page", PageSchema);
