import mongoose, { Schema } from "mongoose";
import { ImageSchema, paise } from "./shared.js";

const VariantSchema = new Schema({
  sku: { type: String, required: true, trim: true, uppercase: true },
  price: { ...paise, default: null }, // GST-inclusive selling price; null = not priced yet
  mrp: { ...paise, default: null },
  stock: { type: Number, default: 0, min: 0 },
  gstRate: { type: Number, default: 18, min: 0, max: 28 },
  hsn: { type: String, trim: true },
  isEnabled: { type: Boolean, default: true },
});

// A series' technical specifications, one column per model (see src/lib/spec-sheet.js).
// A row with one value applies to every model.
const SpecSheetSchema = new Schema(
  {
    models: [
      {
        _id: false,
        name: { type: String, trim: true },
        description: { type: String, trim: true },
      },
    ],
    groups: [
      {
        _id: false,
        title: { type: String, trim: true },
        rows: [
          {
            _id: false,
            label: { type: String, trim: true },
            values: [String],
            key: { type: Boolean, default: false }, // shown in the Models table
          },
        ],
      },
    ],
    datasheetUrl: { type: String, trim: true }, // the brand's datasheet PDF
    source: { type: String, trim: true }, // the page it was imported from
  },
  { _id: false },
);

const ProductSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    brand: {
      type: Schema.Types.ObjectId,
      ref: "Brand",
      required: true,
      index: true,
    },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    // The product's category plus every category above it, so a filter on any level is one index lookup.
    categoryTrail: [
      { type: Schema.Types.ObjectId, ref: "Category", index: true },
    ],
    shortDescription: { type: String, trim: true },
    description: { type: String },
    specs: { type: Map, of: Schema.Types.Mixed, default: {} }, // keyed by Category.specFields[].key
    extraSpecs: [{ _id: false, label: String, value: String }],
    specSheet: { type: SpecSheetSchema, default: null },
    images: [ImageSchema],
    // Images used inside the description (copied with it), kept so they are deleted with the product.
    contentImages: [ImageSchema],
    variants: [VariantSchema],

    isEnabled: { type: Boolean, default: false, index: true },
    isObsolete: { type: Boolean, default: false },
    // Shown in Best Sellers on the home page.
    isBestSeller: { type: Boolean, default: false, index: true },
    sourceUrl: { type: String, trim: true },
    seo: { title: String, description: String },
    salesCount: { type: Number, default: 0 },

    // Derived from variants by deriveVariantFields(); kept on the document so filters and sorts use indexes.
    minPrice: { ...paise, default: null },
    maxPrice: { ...paise, default: null },
    inStock: { type: Boolean, default: false },
    isPurchasable: { type: Boolean, default: false },
  },
  { timestamps: true },
);

ProductSchema.index({ "variants.sku": 1 }, { unique: true });
ProductSchema.index({ isEnabled: 1, isPurchasable: 1, minPrice: 1 });
ProductSchema.index(
  { title: "text", "variants.sku": "text", shortDescription: "text" },
  {
    weights: { "variants.sku": 10, title: 5, shortDescription: 1 },
    name: "product_text",
  },
);

// Recompute the derived price/stock fields. Call this after any change to variants,
// including bulk updates that bypass the save hook.
export function deriveVariantFields(variants = []) {
  const sellable = variants.filter((v) => v.isEnabled && v.price > 0);
  const prices = sellable.map((v) => v.price);
  return {
    minPrice: prices.length ? Math.min(...prices) : null,
    maxPrice: prices.length ? Math.max(...prices) : null,
    inStock: sellable.some((v) => v.stock > 0),
    isPurchasable: sellable.length > 0,
  };
}

ProductSchema.pre("save", function () {
  if (this.isModified("variants"))
    Object.assign(this, deriveVariantFields(this.variants));
});

export default mongoose.models.Product ||
  mongoose.model("Product", ProductSchema);
