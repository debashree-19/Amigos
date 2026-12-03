import mongoose, { Schema } from "mongoose";
import { ImageSchema } from "./shared.js";

// Articles for both the Blog and the Learning Center. They work the same way;
// `section` decides which admin tab and which public pages show an article.
export const ARTICLE_SECTIONS = ["blog", "learning-center"];

const BlogSchema = new Schema(
  {
    section: {
      type: String,
      enum: ARTICLE_SECTIONS,
      default: "blog",
      required: true,
    },
    title: { type: String, required: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    excerpt: { type: String, trim: true },
    content: { type: String, default: "" },
    cover: ImageSchema,
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    publishedAt: { type: Date, default: null },
    author: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true },
);

BlogSchema.index({ section: 1, status: 1, publishedAt: -1 });

export default mongoose.models.Blog || mongoose.model("Blog", BlogSchema);
