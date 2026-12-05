import CartView from "@/components/shop/cart/CartView";
import CheckoutSteps from "@/components/shop/cart/CheckoutSteps";

export const metadata = {
  title: "Cart",
  robots: { index: false },
};

export default function CartPage() {
  return (
    <>
      <CheckoutSteps step={1} title="Your Cart" />
      <CartView />
    </>
  );
}
