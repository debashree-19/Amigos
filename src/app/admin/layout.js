// Admin panel shell. Kept outside the (shop) group so it has no storefront header/footer.
// Replaced by the full sidebar layout in Phase 3.
export const metadata = {
  title: { default: "Admin", template: "%s | Amigos Admin" },
};

export default function AdminLayout({ children }) {
  return (
    <div className="min-h-screen bg-surface-container-low">{children}</div>
  );
}
