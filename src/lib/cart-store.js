"use client";

import { useSyncExternalStore } from "react";
import { MAX_LINE_QTY } from "@/lib/pricing";

// The cart, kept in the browser (localStorage) so shoppers needn't log in
// until checkout. Only ids and quantities are kept: prices, stock and coupon
// checks always come fresh from the server.
// Shape: { items: [{ productId, sku, qty }], coupon: "CODE" | "" }.

const KEY = "amigos-cart";
const EVENT = "amigos-cart-change";
const EMPTY = { items: [], coupon: "" };

let lastRaw = null;
let lastCart = EMPTY;

function read() {
  try {
    const raw = localStorage.getItem(KEY) ?? "";
    if (raw !== lastRaw) {
      lastRaw = raw;
      const c = raw ? JSON.parse(raw) : EMPTY;
      lastCart = {
        items: Array.isArray(c.items) ? c.items : [],
        coupon: typeof c.coupon === "string" ? c.coupon : "",
      };
    }
    return lastCart;
  } catch {
    return EMPTY;
  }
}

function write(cart) {
  try {
    localStorage.setItem(KEY, JSON.stringify(cart));
  } catch {
    // Storage full or blocked: the cart just isn't kept.
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange); // other tabs
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useCart() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

const same = (a, productId, sku) => a.productId === productId && a.sku === sku;

// Adds qty of one model, up to `max` in the cart. Returns the new quantity.
export function addToCart({ productId, sku, qty, max }) {
  const cart = read();
  const found = cart.items.find((x) => same(x, productId, sku));
  const limit = Math.min(max, MAX_LINE_QTY);
  const next = Math.min(limit, (found?.qty ?? 0) + qty);
  write({
    ...cart,
    items: found
      ? cart.items.map((x) =>
          same(x, productId, sku) ? { ...x, qty: next } : x,
        )
      : [...cart.items, { productId, sku, qty: next }],
  });
  return next;
}

export function setCartQty(productId, sku, qty) {
  const cart = read();
  write({
    ...cart,
    items: cart.items.map((x) =>
      same(x, productId, sku)
        ? { ...x, qty: Math.max(1, Math.min(MAX_LINE_QTY, qty)) }
        : x,
    ),
  });
}

export function removeFromCart(productId, sku) {
  const cart = read();
  write({ ...cart, items: cart.items.filter((x) => !same(x, productId, sku)) });
}

export function setCartCoupon(code) {
  write({ ...read(), coupon: code });
}

export function clearCart() {
  write(EMPTY);
}
