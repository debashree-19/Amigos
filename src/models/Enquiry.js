import mongoose, { Schema } from "mongoose";

// A message from the Contact Us form. Kept so the admin can follow it up
// (an email to the admin is added once an email provider is set up).
const EnquirySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    company: { type: String, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    subject: { type: String, trim: true },
    message: { type: String, required: true, trim: true },
    user: { type: Schema.Types.ObjectId, ref: "User" }, // if logged in
    isHandled: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

EnquirySchema.index({ createdAt: -1 });

export default mongoose.models.Enquiry ||
  mongoose.model("Enquiry", EnquirySchema);
