import Link from "next/link";
import { Suspense } from "react";
import { logoutAction } from "@/app/(shop)/auth-actions";
import { requireAdmin } from "@/lib/auth-guards";

// Placeholder until Phase 3 builds the dashboard. Proves the admin-only gate works.
export default function AdminHome() {
  return (
    <main className="max-w-5xl mx-auto px-page-margin py-section">
      <Suspense fallback={<p className="font-body text-body-md">Loading...</p>}>
        <AdminWelcome />
      </Suspense>
    </main>
  );
}

async function AdminWelcome() {
  const admin = await requireAdmin("/admin");
  return (
    <div className="rounded-lg bg-surface border border-outline-variant p-gutter-xl flex flex-col gap-gutter-md">
      <h1 className="font-headline text-headline-lg text-primary">
        Welcome, {admin.name}
      </h1>
      <p className="font-body text-body-md text-on-surface-variant">
        You are signed in as an admin. The dashboard, categories, products,
        coupons, users, orders and blogs tabs are built in the next phase.
      </p>
      <div className="flex gap-gutter-sm">
        <Link
          href="/"
          className="px-gutter-md py-gutter-xs rounded bg-primary text-on-primary font-label text-label-lg"
        >
          View store
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="px-gutter-md py-gutter-xs rounded border border-outline-variant font-label text-label-lg"
          >
            Logout
          </button>
        </form>
      </div>
    </div>
  );
}
