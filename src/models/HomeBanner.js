import mongoose, { Schema } from "mongoose";
import { ImageSchema } from "./shared.js";

// One slide of the home page hero slider, managed in Admin › Home Banners.
const HomeBannerSchema = new Schema(
  {
    image: { type: ImageSchema, required: true },
    // Optional portrait crop for phones; the desktop image is used when empty.
    mobileImage: ImageSchema,
    // Heading's first line (green) and second line (orange).
    heading: { type: String, trim: true, default: "" },
    highlight: { type: String, trim: true, default: "" },
    text: { type: String, trim: true, default: "" },
    buttonLabel: { type: String, trim: true, default: "" },
    link: { type: String, trim: true, default: "" },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export default mongoose.models.HomeBanner ||
  mongoose.model("HomeBanner", HomeBannerSchema);
