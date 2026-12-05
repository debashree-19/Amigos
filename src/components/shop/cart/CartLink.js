"use client";

import Link from "next/link";
import Icon from "@/components/ui/Icon";
import { useCart } from "@/lib/cart-store";

// The header's cart button, with how many items are in the cart.
export default function CartLink({ className }) {
  const { items } = useCart();
  const count = items.reduce((s, i) => s + (Number(i.qty) || 0), 0);
  return (
    <Link
      href="/cart"
      aria-label={count ? `Cart, ${count} items` : "Cart"}
      className={`relative ${className}`}
    >
      <Icon name="shopping_bag" className="text-title-lg" />
      {count > 0 && (
        <span
          aria-hidden="true"
          className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-secondary text-on-secondary font-label text-label-sm tabular-nums"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
