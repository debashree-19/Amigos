import { connection } from "next/server";
import { auth } from "@/auth";

// Read the session from a Server Component. Use this instead of calling auth()
// directly in components: for signed-out visitors Auth.js generates a random
// CSRF token, and Cache Components rejects random values during prerendering
// unless rendering has first been deferred to request time with connection().
export async function getSession() {
  await connection();
  return auth();
}
