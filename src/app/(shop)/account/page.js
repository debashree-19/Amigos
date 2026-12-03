import { Suspense } from "react";
import Icon from "@/components/ui/Icon";
import { requireUser } from "@/lib/auth-guards";
import { logoutAction } from "../auth-actions";

export const metadata = { title: "My Account" };

export default function AccountPage() {
  return (
    <section className="max-w-7xl mx-auto px-page-margin py-section flex flex-col gap-gutter-lg">
      <h1 className="font-headline text-headline-lg text-primary">
        My Account
      </h1>
      <Suspense
        fallback={
          <p className="font-body text-body-md text-on-surface-variant">
            Loading...
          </p>
        }
      >
        <AccountDetails />
      </Suspense>
    </section>
  );
}

async function AccountDetails() {
  const user = await requireUser("/account");
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
      <div className="rounded-md border border-outline-variant p-gutter-lg flex flex-col gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm text-primary">
          <Icon name="account_circle" className="text-headline-lg" />
          <span className="font-title text-title-lg">{user.name}</span>
        </div>
        <p className="font-body text-body-md text-on-surface-variant">
          {user.email}
        </p>
        {user.phone && (
          <p className="font-body text-body-md text-on-surface-variant tabular-nums">
            {user.phone}
          </p>
        )}
        <form action={logoutAction} className="mt-gutter-sm">
          <button
            type="submit"
            className="px-gutter-md py-gutter-xs rounded border border-outline-variant font-label text-label-lg text-on-surface hover:border-secondary hover:text-secondary"
          >
            Logout
          </button>
        </form>
      </div>
      <div className="lg:col-span-2 rounded-md border border-outline-variant bg-surface-container-low p-gutter-lg flex flex-col gap-gutter-sm">
        <h2 className="font-headline text-headline-md text-on-surface">
          My Orders
        </h2>
        <p className="font-body text-body-md text-on-surface-variant">
          You have no orders yet.
        </p>
      </div>
    </div>
  );
}
