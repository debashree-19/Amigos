"use server";

import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import { objectId } from "@/lib/validators/admin";
import User from "@/models/User";

// Blocked users can't log in, and lose access at once if logged in.
// Admin accounts are managed only in the database (npm run create-admin), so
// they can't be blocked here: one admin can't lock the others out.
export async function toggleUserBlocked(id) {
  await requireAdmin();
  if (!objectId.safeParse(id).success) return { error: "Invalid user" };
  await connectDB();
  const user = await User.findById(id).select("role isBlocked");
  if (!user) return { error: "This user no longer exists." };
  if (user.role === "admin")
    return { error: "Admin accounts are managed in the database." };
  user.isBlocked = !user.isBlocked;
  await user.save();
  refresh();
}
