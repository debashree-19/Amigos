import { Suspense } from "react";
import AdminProfile, { AdminLogoutForm } from "@/components/admin/AdminProfile";
import AdminShell from "@/components/admin/AdminShell";

// Admin panel shell, outside the (shop) group so it has no storefront header/footer.
// Access is enforced by requireAdmin() in every page and Server Action (plus the proxy).
export const metadata = {
  title: { default: "Admin", template: "%s | Amigos Admin" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }) {
  return (
    <div className="bg-surface-container-low">
      <AdminShell
        profile={
          <Suspense>
            <AdminProfile />
          </Suspense>
        }
        logoutForm={<AdminLogoutForm />}
      >
        {children}
      </AdminShell>
    </div>
  );
}
