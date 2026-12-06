import Link from "next/link";
import { logoutAction } from "@/app/(shop)/auth-actions";
import Icon from "@/components/ui/Icon";
import { getCurrentUser } from "@/lib/auth-guards";

const linkClass = "hover:text-secondary transition-colors";

// Reads the session cookie, so it must render inside <Suspense> (Cache Components).
// Uses the database user, so a blocked account or a login ended by a password
// reset shows as logged out.
export default async function HeaderAccount() {
  const user = await getCurrentUser();

  if (!user) return <LoggedOutLinks />;

  return (
    <div className="flex items-center gap-gutter-sm font-label text-label-lg text-on-surface-variant">
      {user.role === "admin" && (
        <Link
          href="/admin"
          className={`hidden md:inline-flex items-center gap-1 ${linkClass}`}
          title="Admin panel"
        >
          <Icon name="admin_panel_settings" className="text-title-md" />
          <span className="hidden 2xl:inline">Admin</span>
        </Link>
      )}
      <Link
        href="/account"
        className={`inline-flex items-center gap-1 ${linkClass}`}
        title={user.email}
      >
        <Icon name="account_circle" className="text-title-lg" />
        <span className="hidden 2xl:inline max-w-28 truncate">
          {user.name?.split(" ")[0]}
        </span>
      </Link>
      <form action={logoutAction} className="hidden sm:block">
        <button type="submit" className={linkClass}>
          Logout
        </button>
      </form>
    </div>
  );
}

export function LoggedOutLinks() {
  return (
    <div className="hidden sm:flex items-center gap-gutter-xs font-label text-label-lg text-on-surface-variant">
      <Link href="/login" className={linkClass}>
        Login
      </Link>
      <span className="text-outline-variant" aria-hidden="true">
        |
      </span>
      <Link href="/register" className={linkClass}>
        Register
      </Link>
    </div>
  );
}

// Footer of the mobile drawer.
export async function MobileAccount() {
  const user = await getCurrentUser();
  const button =
    "flex-1 text-center px-gutter-md py-gutter-sm rounded font-label text-label-lg";

  if (!user) return <MobileLoggedOut />;

  return (
    <div className="flex flex-col gap-gutter-sm">
      <p className="font-body text-body-sm text-on-surface-variant truncate">
        Signed in as <span className="text-on-surface">{user.email}</span>
      </p>
      <div className="flex gap-gutter-sm">
        <Link
          href="/account"
          className={`${button} bg-primary text-on-primary`}
        >
          My Account
        </Link>
        {user.role === "admin" && (
          <Link
            href="/admin"
            className={`${button} border border-primary text-primary`}
          >
            Admin
          </Link>
        )}
      </div>
      <form action={logoutAction}>
        <button
          type="submit"
          className={`${button} w-full border border-outline-variant text-on-surface`}
        >
          Logout
        </button>
      </form>
    </div>
  );
}

export function MobileLoggedOut() {
  const button =
    "flex-1 text-center px-gutter-md py-gutter-sm rounded font-label text-label-lg";
  return (
    <div className="flex gap-gutter-sm">
      <Link href="/login" className={`${button} bg-primary text-on-primary`}>
        Login
      </Link>
      <Link
        href="/register"
        className={`${button} border border-primary text-primary`}
      >
        Register
      </Link>
    </div>
  );
}
