import Link from "next/link";
import { logoutAction } from "@/app/(shop)/auth-actions";
import Icon from "@/components/ui/Icon";
import { getSession } from "@/lib/session";

// Top-right profile menu. Reads the session, so render inside <Suspense>.
export default async function AdminProfile() {
  const user = (await getSession())?.user;
  if (!user) return null;
  const initial = user.name?.trim()[0]?.toUpperCase() ?? "A";

  return (
    <details className="relative">
      <summary className="list-none cursor-pointer flex items-center gap-gutter-sm">
        <span className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center font-headline text-title-lg">
          {initial}
        </span>
        <Icon
          name="expand_more"
          className="text-title-lg text-on-surface-variant"
        />
      </summary>
      <div className="absolute right-0 mt-gutter-sm w-64 rounded-md border border-outline-variant bg-surface shadow-lg z-40">
        <div className="px-gutter-md py-gutter-md border-b border-outline-variant">
          <p className="font-title text-title-md text-on-surface">
            {user.name}
          </p>
          <p className="font-body text-body-sm text-on-surface-variant truncate">
            {user.email}
          </p>
        </div>
        <Link
          href="/account"
          className="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm font-body text-body-md hover:bg-surface-container"
        >
          <Icon name="person" className="text-title-lg" />
          Profile
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm font-body text-body-md hover:bg-surface-container"
          >
            <Icon name="logout" className="text-title-lg" />
            Sign Out
          </button>
        </form>
      </div>
    </details>
  );
}

export function AdminLogoutForm() {
  return (
    <form action={logoutAction}>
      <button
        type="submit"
        className="flex items-center gap-gutter-sm w-full px-gutter-md py-gutter-sm rounded font-title text-title-md text-on-primary/85 hover:bg-on-primary/10 hover:text-on-primary"
      >
        <Icon name="logout" className="text-title-lg" />
        Logout
      </button>
    </form>
  );
}
