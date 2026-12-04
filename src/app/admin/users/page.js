import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import AdminLoading from "@/app/admin/loading";
import Pagination from "@/components/admin/Pagination";
import RowAction from "@/components/admin/RowAction";
import { Badge, Card, PageHeader, Switch, table } from "@/components/admin/ui";
import Icon from "@/components/ui/Icon";
import { requireAdmin } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import { formatDate } from "@/lib/format";
import User from "@/models/User";
import { toggleUserBlocked, toggleUserRole } from "./actions";

export const metadata = { title: "Users" };

const PER_PAGE = 25;
const selectClass =
  "rounded border border-outline-variant bg-surface px-gutter-sm py-gutter-sm font-body text-body-md outline-none focus:border-secondary";

export default function UsersPage({ searchParams }) {
  return (
    <>
      <PageHeader title="Users List" crumbs={[{ label: "Users" }]} />
      <Suspense fallback={<AdminLoading />}>
        <UserTable searchParams={searchParams} />
      </Suspense>
    </>
  );
}

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

async function UserTable({ searchParams }) {
  const me = await requireAdmin("/admin/users");
  const sp = await searchParams;
  const one = (k) => (Array.isArray(sp[k]) ? sp[k][0] : sp[k]) ?? "";
  const filters = {
    q: one("q").trim(),
    role: ["user", "admin"].includes(one("role")) ? one("role") : "",
    status: ["active", "blocked"].includes(one("status")) ? one("status") : "",
  };
  const page = Math.max(1, Number.parseInt(one("page"), 10) || 1);

  const query = {};
  if (filters.q) {
    const rx = new RegExp(escapeRegex(filters.q), "i");
    query.$or = [{ name: rx }, { email: rx }, { phone: rx }];
  }
  if (filters.role) query.role = filters.role;
  if (filters.status) query.isBlocked = filters.status === "blocked";

  await connectDB();
  const total = await User.countDocuments(query);
  const pageCount = Math.max(1, Math.ceil(total / PER_PAGE));
  const current = Math.min(page, pageCount);
  const users = await User.find(query)
    .sort({ createdAt: -1, _id: 1 })
    .skip((current - 1) * PER_PAGE)
    .limit(PER_PAGE)
    .select("name email phone role isBlocked emailVerified createdAt")
    .lean();
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, v]) => v),
  );

  return (
    <Card className="overflow-hidden">
      <Form
        action="/admin/users"
        className="flex flex-wrap items-end gap-gutter-sm p-gutter-md"
      >
        <div className="relative w-full sm:w-80">
          <Icon
            name="search"
            className="absolute left-gutter-sm top-1/2 -translate-y-1/2 text-on-surface-variant text-title-lg"
          />
          <input
            name="q"
            defaultValue={filters.q}
            placeholder="Name, email or phone"
            aria-label="Search users"
            className="w-full rounded border border-outline-variant bg-surface pl-gutter-xl pr-gutter-md py-gutter-sm font-body text-body-md outline-none focus:border-secondary"
          />
        </div>
        <select
          name="role"
          defaultValue={filters.role}
          aria-label="Role"
          className={selectClass}
        >
          <option value="">Customers & admins</option>
          <option value="user">Customers</option>
          <option value="admin">Admins</option>
        </select>
        <select
          name="status"
          defaultValue={filters.status}
          aria-label="Status"
          className={selectClass}
        >
          <option value="">Active & blocked</option>
          <option value="active">Active</option>
          <option value="blocked">Blocked</option>
        </select>
        <button
          type="submit"
          className="px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg"
        >
          Filter
        </button>
        {Object.keys(params).length > 0 && (
          <Link
            href="/admin/users"
            className="px-gutter-sm py-gutter-sm font-label text-label-lg text-on-surface-variant hover:text-secondary"
          >
            Clear
          </Link>
        )}
      </Form>

      <div className={table.wrap}>
        <table className={table.table}>
          <thead className={table.thead}>
            <tr>
              <th className={table.th}>User</th>
              <th className={table.th}>Email</th>
              <th className={table.th}>Phone</th>
              <th className={table.th}>Email verify</th>
              <th className={table.th}>Role</th>
              <th className={table.th}>Joined</th>
              <th className={table.th}>Blocked</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => {
              const id = String(u._id);
              const isMe = id === me.id;
              const isAdmin = u.role === "admin";
              return (
                <tr key={id} className={table.tr}>
                  <td className={`${table.td} min-w-48`}>
                    <div className="flex items-center gap-gutter-sm">
                      <span
                        aria-hidden="true"
                        className="w-10 h-10 shrink-0 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-title text-title-md uppercase"
                      >
                        {u.name?.trim()?.[0] ?? "?"}
                      </span>
                      <span>
                        {u.name}
                        {isMe && (
                          <span className="ml-gutter-xs">
                            <Badge>You</Badge>
                          </span>
                        )}
                      </span>
                    </div>
                  </td>
                  <td className={table.td}>
                    <span className="inline-flex items-center gap-gutter-xs">
                      <Icon
                        name="mail"
                        className="text-title-md text-on-surface-variant"
                      />
                      {u.email}
                    </span>
                  </td>
                  <td className={`${table.td} whitespace-nowrap`}>
                    {u.phone || (
                      <span className="text-on-surface-variant">None</span>
                    )}
                  </td>
                  <td className={table.td}>
                    {u.emailVerified ? (
                      <Badge tone="success">Verified</Badge>
                    ) : (
                      <Badge tone="danger">Not verified</Badge>
                    )}
                  </td>
                  <td className={table.td}>
                    <div className="flex flex-col items-start gap-1">
                      <Badge tone={isAdmin ? "warning" : "neutral"}>
                        {isAdmin ? "Admin" : "Customer"}
                      </Badge>
                      {!isMe && (
                        <RowAction
                          action={toggleUserRole.bind(null, id)}
                          confirm={
                            isAdmin
                              ? `Remove admin access from ${u.name}? They become a customer.`
                              : `Make ${u.name} an admin? They will be able to change everything in this admin panel.`
                          }
                          label={
                            isAdmin
                              ? `Make ${u.name} a customer`
                              : `Make ${u.name} an admin`
                          }
                          className="font-label text-label-sm text-primary hover:text-secondary underline-offset-2 hover:underline"
                        >
                          {isAdmin ? "Make customer" : "Make admin"}
                        </RowAction>
                      )}
                    </div>
                  </td>
                  <td className={`${table.td} whitespace-nowrap`}>
                    {formatDate(u.createdAt)}
                  </td>
                  <td className={table.td}>
                    {isMe ? (
                      <span className="font-body text-body-sm text-on-surface-variant">
                        —
                      </span>
                    ) : (
                      <RowAction
                        action={toggleUserBlocked.bind(null, id)}
                        confirm={
                          u.isBlocked
                            ? undefined
                            : `Block ${u.name}? They will be logged out and can't log in until unblocked.`
                        }
                        label={
                          u.isBlocked ? `Unblock ${u.name}` : `Block ${u.name}`
                        }
                      >
                        <Switch on={u.isBlocked} />
                      </RowAction>
                    )}
                  </td>
                </tr>
              );
            })}
            {users.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-gutter-md py-gutter-xl text-center text-on-surface-variant"
                >
                  No users match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination
        basePath="/admin/users"
        params={params}
        page={current}
        pageCount={pageCount}
        total={total}
        perPage={PER_PAGE}
      />
    </Card>
  );
}
