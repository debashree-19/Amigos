import mongoose, { Schema } from "mongoose";
import { ImageSchema } from "./shared.js";

// A spec a category's products fill in, used for compare rows and spec filters.
const SpecFieldSchema = new Schema(
  {
    key: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    unit: { type: String, trim: true },
    type: { type: String, enum: ["number", "text"], default: "text" },
    filterable: { type: Boolean, default: false },
  },
  { _id: false },
);

const CategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, lowercase: true, trim: true },
    parent: { type: Schema.Types.ObjectId, ref: "Category", default: null },
    level: { type: Number, required: true, min: 1, max: 3 },
    // Full slug path, e.g. "oscilloscopes/benchtop-oscilloscopes". Unique across the tree.
    path: { type: String, required: true, unique: true },
    // Ids of every category above this one, top level first.
    ancestors: [{ type: Schema.Types.ObjectId, ref: "Category" }],
    description: { type: String, trim: true },
    image: ImageSchema,
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    specFields: [SpecFieldSchema],
  },
  { timestamps: true },
);

CategorySchema.index({ parent: 1, sortOrder: 1, name: 1 });

export default mongoose.models.Category ||
  mongoose.model("Category", CategorySchema);
