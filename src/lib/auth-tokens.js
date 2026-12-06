import { createHash, randomBytes } from "node:crypto";
import { connectDB } from "@/lib/db";
import AuthToken from "@/models/AuthToken";

const LIFETIME_MS = {
  "reset-password": 60 * 60 * 1000, // 1 hour
  "verify-email": 48 * 60 * 60 * 1000, // 2 days
};

const hash = (token) => createHash("sha256").update(token).digest("hex");

// A new single-use token for the link in an email. Earlier tokens of the same
// type for this user stop working, so only the latest email's link works.
export async function createToken(userId, type) {
  await connectDB();
  await AuthToken.deleteMany({ user: userId, type });
  const token = randomBytes(32).toString("base64url");
  await AuthToken.create({
    user: userId,
    type,
    tokenHash: hash(token),
    expiresAt: new Date(Date.now() + LIFETIME_MS[type]),
  });
  return token;
}

const valid = (token, type) => ({
  tokenHash: hash(String(token)),
  type,
  expiresAt: { $gt: new Date() },
});

// The user id a token belongs to, or null if it's wrong, used or expired.
// Leaves the token in place (for showing the reset form).
export async function findToken(token, type) {
  if (!token) return null;
  await connectDB();
  const row = await AuthToken.findOne(valid(token, type)).select("user").lean();
  return row ? String(row.user) : null;
}

// Like findToken, but uses the token up so its link works only once.
export async function consumeToken(token, type) {
  if (!token) return null;
  await connectDB();
  const row = await AuthToken.findOneAndDelete(valid(token, type))
    .select("user")
    .lean();
  return row ? String(row.user) : null;
}
