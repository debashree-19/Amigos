"use client";

import { useRouter } from "next/navigation";
import { addToCart } from "@/lib/cart-store";
import { MAX_LINE_QTY } from "@/lib/pricing";

// Puts a past order's items back in the cart and opens it. The cart page then
// checks what is still on sale, the current prices and stock.
export default function BuyAgainButton({ items }) {
  const router = useRouter();
  function buyAgain() {
    for (const i of items)
      addToCart({
        productId: i.productId,
        sku: i.sku,
        qty: i.qty,
        max: MAX_LINE_QTY,
      });
    router.push("/cart");
  }
  return (
    <button
      type="button"
      onClick={buyAgain}
      className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-primary text-on-primary font-label text-label-sm hover:opacity-90"
    >
      Buy Again
    </button>
  );
}
