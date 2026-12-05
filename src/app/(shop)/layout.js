import CompareTray from "@/components/shop/compare/CompareTray";
import Footer from "@/components/shop/Footer";
import Header from "@/components/shop/Header";

// Storefront chrome. The admin panel lives outside this group and gets its own layout.
export default function ShopLayout({ children }) {
  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <CompareTray />
    </>
  );
}
