"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

const noop = () => () => {};
// False while the page is server-rendered/hydrating, true once the browser's cart is readable.
export const useHydrated = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

// Loads the priced cart from the server whenever the cart (or the delivery
// state, which decides CGST+SGST versus IGST) changes.
export function usePricedCart(cart, state = "") {
  const [result, setResult] = useState({ data: null, error: "" });
  const key = JSON.stringify({ ...cart, state });
  useEffect(() => {
    const { items, coupon, state } = JSON.parse(key);
    if (!items.length) {
      setResult({ data: null, error: "" });
      return;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items, coupon, state: state || undefined }),
          signal: ctrl.signal,
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Couldn't load your cart.");
        setResult({ data: json, error: "" });
      } catch (e) {
        if (e.name !== "AbortError")
          setResult((r) => ({ ...r, error: e.message }));
      }
    }, 150);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [key]);
  return result;
}
