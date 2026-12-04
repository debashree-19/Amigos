"use server";

import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import { objectId } from "@/lib/validators/admin";
import User from "@/models/User";

// Admins can't change their own role or block themselves, so the admin doing
// the change always remains: the store can't be locked out of its admin panel.
async function load(id, me) {
  if (!objectId.safeParse(id).success) return { error: "Invalid user" };
  if (id === me.id)
    return {
      error: "You can't change your own account here. Ask another admin.",
    };
  await connectDB();
  const user = await User.findById(id).select("role isBlocked");
  return user ? { user } : { error: "This user no longer exists." };
}

// Make a customer an admin, or an admin a customer.
export async function toggleUserRole(id) {
  const me = await requireAdmin();
  const { user, error } = await load(id, me);
  if (error) return { error };
  user.role = user.role === "admin" ? "user" : "admin";
  await user.save();
  refresh();
}

// Blocked users can't log in, and lose access at once if logged in.
export async function toggleUserBlocked(id) {
  const me = await requireAdmin();
  const { user, error } = await load(id, me);
  if (error) return { error };
  user.isBlocked = !user.isBlocked;
  await user.save();
  refresh();
}
