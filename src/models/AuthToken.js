import mongoose, { Schema } from "mongoose";

// One-time links sent by email: password reset and email verification. Only a
// SHA-256 hash of the token is stored, so a database leak can't be used to
// reset passwords. MongoDB deletes expired tokens itself (TTL index).
const AuthTokenSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  type: {
    type: String,
    enum: ["reset-password", "verify-email"],
    required: true,
  },
  tokenHash: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true, expires: 0 },
});
AuthTokenSchema.index({ user: 1, type: 1 });

export default mongoose.models.AuthToken ||
  mongoose.model("AuthToken", AuthTokenSchema);
