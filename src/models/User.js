import mongoose, { Schema } from "mongoose";

const AddressSchema = new Schema({
  label: { type: String, trim: true },
  fullName: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  line1: { type: String, required: true, trim: true },
  line2: { type: String, trim: true },
  city: { type: String, required: true, trim: true },
  state: { type: String, required: true, trim: true },
  pincode: { type: String, required: true, trim: true },
  isDefault: { type: Boolean, default: false },
});

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
      index: true,
    },
    phone: { type: String, trim: true },
    addresses: [AddressSchema],
    isBlocked: { type: Boolean, default: false },
    emailVerified: { type: Date, default: null },
    // Logins made before this stop working (set when the password is reset).
    passwordChangedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export default mongoose.models.User || mongoose.model("User", UserSchema);
