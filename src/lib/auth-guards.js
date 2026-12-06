import { redirect } from "next/navigation";
import { cache } from "react";
import { connectDB } from "@/lib/db";
import { getSession } from "@/lib/session";
import User from "@/models/User";

// Data Access Layer for authorization. Every protected page, Server Action and
// API route calls one of these. The proxy only does a fast cookie check; these
// re-read the user from the database so blocks and role changes apply at once.

// Current user from the database, or null. Cached per request.
export const getCurrentUser = cache(async () => {
  const session = await getSession();
  if (!session?.user?.id) return null;
  await connectDB();
  const user = await User.findById(session.user.id)
    .select("name email role phone isBlocked emailVerified passwordChangedAt")
    .lean();
  if (!user || user.isBlocked) return null;
  // Signed in before the password was last reset: that login has ended.
  if (user.passwordChangedAt && session.signedInAt < user.passwordChangedAt)
    return null;
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone ?? "",
    emailVerified: Boolean(user.emailVerified),
  };
});

// For pages and Server Actions: sends signed-out users to the login page.
export async function requireUser(returnTo = "/account") {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?callbackUrl=${encodeURIComponent(returnTo)}`);
  return user;
}

// For admin pages and Server Actions: non-admins are sent to the home page.
export async function requireAdmin(returnTo = "/admin") {
  const user = await requireUser(returnTo);
  if (user.role !== "admin") redirect("/");
  return user;
}

// For API route handlers, which should answer with a status code, not a redirect.
export async function adminOrNull() {
  const user = await getCurrentUser();
  return user?.role === "admin" ? user : null;
}
