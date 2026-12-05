"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import FormAlert from "@/components/shop/FormAlert";
import Icon from "@/components/ui/Icon";
import {
  removeFromCart,
  setCartCoupon,
  setCartQty,
  useCart,
} from "@/lib/cart-store";
import { formatInr } from "@/lib/format";
import { imageUrl } from "@/lib/image-url";

const noop = () => () => {};
// False while the page is server-rendered/hydrating, true once the browser's cart is readable.
const useHydrated = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

// Loads the priced cart from the server whenever the cart changes.
function usePricedCart(cart) {
  const [state, setState] = useState({ data: null, error: "" });
  const key = JSON.stringify(cart);
  useEffect(() => {
    const { items, coupon } = JSON.parse(key);
    if (!items.length) {
      setState({ data: null, error: "" });
      return;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items, coupon }),
          signal: ctrl.signal,
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Couldn't load your cart.");
        setState({ data: json, error: "" });
      } catch (e) {
        if (e.name !== "AbortError")
          setState((s) => ({ ...s, error: e.message }));
      }
    }, 150);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [key]);
  return state;
}

export default function CartView() {
  const hydrated = useHydrated();
  const cart = useCart();
  const { data, error } = usePricedCart(cart);
  const [reduced, setReduced] = useState([]);

  // Quantities above what's in stock are brought down in the saved cart too.
  useEffect(() => {
    const cut = (data?.lines ?? []).filter((l) => l.problem === "reduced");
    if (!cut.length) return;
    setReduced((r) => [...new Set([...r, ...cut.map((l) => l.sku)])]);
    for (const l of cut) setCartQty(l.productId, l.sku, l.qty);
  }, [data]);

  if (!hydrated || (cart.items.length && !data && !error))
    return <CartSkeleton />;

  if (!cart.items.length)
    return (
      <div className="max-w-7xl mx-auto px-page-margin py-section flex flex-col items-center gap-gutter-md text-center">
        <Icon name="shopping_bag" className="text-display-lg text-outline" />
        <h2 className="font-headline text-headline-md text-primary">
          Your cart is empty
        </h2>
        <p className="font-body text-body-md text-on-surface-variant">
          Browse the catalogue and add instruments to your cart.
        </p>
        <Link
          href="/products"
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90"
        >
          Shop Instruments
        </Link>
      </div>
    );

  const lines = data?.lines ?? [];
  const blocked = lines.filter(
    (l) => l.problem === "unavailable" || l.problem === "out-of-stock",
  );

  return (
    <div className="max-w-7xl mx-auto px-page-margin py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
      <div className="lg:col-span-7 flex flex-col gap-gutter-md">
        <FormAlert message={error} />
        {reduced.length > 0 && (
          <output className="block rounded border border-tertiary bg-tertiary-container text-on-tertiary-container px-gutter-md py-gutter-sm font-body text-body-md">
            We lowered the quantity of {reduced.join(", ")} to the number in
            stock.
          </output>
        )}
        <div className="bg-surface border border-outline-variant rounded-md p-gutter-lg flex flex-col shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
            <h2 className="font-headline text-headline-md text-primary">
              Your Cart ({data?.count ?? 0})
            </h2>
            <Link
              href="/products"
              className="font-label text-label-lg text-secondary hover:underline"
            >
              + Add More Instruments
            </Link>
          </div>
          {lines.map((l) => (
            <CartRow key={`${l.productId}:${l.sku}`} line={l} />
          ))}
        </div>
      </div>

      <aside className="lg:col-span-5 lg:sticky lg:top-40">
        <Summary data={data} coupon={cart.coupon} blocked={blocked.length} />
      </aside>
    </div>
  );
}

function CartRow({ line: l }) {
  const remove = () => removeFromCart(l.productId, l.sku);
  if (l.problem === "unavailable")
    return (
      <div className="flex items-center justify-between gap-gutter-md py-gutter-md border-b border-outline-variant last:border-0">
        <p className="font-body text-body-md text-on-surface-variant">
          <span className="font-mono">{l.sku}</span> is no longer available.
        </p>
        <RemoveButton onClick={remove} label={l.sku} />
      </div>
    );

  const out = l.problem === "out-of-stock";
  return (
    <div className="grid grid-cols-12 items-center gap-gutter-md py-gutter-md border-b border-outline-variant last:border-0">
      <Link
        href={`/products/${l.slug}`}
        className="col-span-3 sm:col-span-2 aspect-square rounded bg-surface-container-low border border-outline-variant p-gutter-xs flex items-center justify-center"
      >
        {l.image ? (
          // biome-ignore lint/performance/noImgElement: Cloudinary-resized thumbnail
          <img
            src={imageUrl(l.image, 160)}
            alt=""
            className="max-h-full max-w-full object-contain"
          />
        ) : (
          <Icon name="image" className="text-headline-md text-outline" />
        )}
      </Link>
      <div className="col-span-9 sm:col-span-5 flex flex-col gap-gutter-xs min-w-0">
        <span className="font-mono text-label-sm text-primary break-all">
          {l.brand} · {l.sku}
        </span>
        <Link
          href={`/products/${l.slug}`}
          className="font-title text-title-md text-on-surface hover:text-secondary"
        >
          {l.title}
        </Link>
        <span className="font-body text-body-sm text-on-surface-variant tabular-nums">
          {formatInr(l.unitPrice)} each · incl. {l.gstRate}% GST
        </span>
        {out && (
          <span className="font-label text-label-sm text-error">
            Out of stock: remove it to check out
          </span>
        )}
      </div>
      <div className="col-span-6 sm:col-span-3 flex items-center gap-gutter-sm">
        {!out && (
          <div className="inline-flex items-center rounded border border-outline-variant bg-surface">
            <button
              type="button"
              onClick={() => setCartQty(l.productId, l.sku, l.qty - 1)}
              disabled={l.qty <= 1}
              aria-label={`Decrease ${l.sku} quantity`}
              className="px-gutter-sm py-gutter-xs hover:text-secondary font-title text-title-md disabled:opacity-40"
            >
              −
            </button>
            <output className="px-gutter-sm font-title text-title-md tabular-nums">
              <span className="sr-only">{l.sku} quantity </span>
              {l.qty}
            </output>
            <button
              type="button"
              onClick={() => setCartQty(l.productId, l.sku, l.qty + 1)}
              disabled={l.qty >= l.maxQty}
              aria-label={`Increase ${l.sku} quantity`}
              className="px-gutter-sm py-gutter-xs hover:text-secondary font-title text-title-md disabled:opacity-40"
            >
              +
            </button>
          </div>
        )}
        <RemoveButton onClick={remove} label={l.sku} />
      </div>
      <div className="col-span-6 sm:col-span-2 text-right">
        <span
          className={`font-title text-title-lg tabular-nums ${out ? "text-outline line-through" : "text-secondary"}`}
        >
          {formatInr(l.unitPrice * l.qty)}
        </span>
      </div>
    </div>
  );
}

function RemoveButton({ onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Remove ${label} from cart`}
      className="w-9 h-9 rounded-full inline-flex items-center justify-center text-on-surface-variant hover:text-error hover:bg-surface-container-low"
    >
      <Icon name="delete" className="text-title-lg" />
    </button>
  );
}

function Summary({ data, coupon, blocked }) {
  const ready = data && data.count > 0 && blocked === 0;
  return (
    <div className="rounded-md bg-secondary-container border-2 border-secondary p-gutter-lg flex flex-col gap-gutter-lg shadow-md">
      <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
        <h2 className="font-headline text-headline-md text-on-secondary-container">
          Order Summary
        </h2>
        <span className="px-gutter-sm py-0.5 rounded-full bg-tertiary text-on-tertiary font-label text-label-sm">
          GST Included
        </span>
      </div>

      <dl className="flex flex-col gap-gutter-sm font-body text-body-md text-on-secondary-container">
        <Row
          label={`Items (${data?.count ?? 0})`}
          value={formatInr(data?.subtotal ?? 0)}
        />
        {data?.discount > 0 && (
          <Row
            label={`Coupon ${data.coupon.code}`}
            value={`− ${formatInr(data.discount)}`}
            strong
          />
        )}
        <Row
          label="Taxable value (excl. GST)"
          value={formatInr(data?.taxable ?? 0)}
        />
        <Row label="GST" value={formatInr(data?.gst ?? 0)} />
        <Row label="Shipping" value="At checkout" />
      </dl>

      <CouponBox coupon={coupon} result={data?.coupon} />

      <div className="border-t border-outline-variant pt-gutter-md flex items-baseline justify-between">
        <span className="font-headline text-headline-md text-on-secondary-container">
          Total
        </span>
        <span className="font-display text-display-lg-mobile text-secondary tabular-nums">
          {formatInr(data?.total ?? 0)}
        </span>
      </div>

      {ready ? (
        <Link
          href="/checkout"
          className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90 shadow-md"
        >
          <Icon name="lock" className="text-title-md" />
          Proceed to Checkout
        </Link>
      ) : (
        <p className="font-body text-body-sm text-on-secondary-container">
          {blocked
            ? "Remove the items that can't be bought to continue."
            : "Add an item to continue."}
        </p>
      )}
      <p className="font-body text-body-sm text-on-secondary-container">
        GST is shown as CGST + SGST or IGST at checkout, based on the delivery
        state. Every order comes with a GST tax invoice.
      </p>
    </div>
  );
}

function Row({ label, value, strong }) {
  return (
    <div className="flex items-center justify-between gap-gutter-md">
      <dt>{label}</dt>
      <dd
        className={`tabular-nums font-title text-title-md ${strong ? "text-secondary" : ""}`}
      >
        {value}
      </dd>
    </div>
  );
}

function CouponBox({ coupon, result }) {
  const [text, setText] = useState("");
  if (coupon)
    return (
      <div className="flex flex-col gap-gutter-xs">
        <div className="flex items-center justify-between gap-gutter-sm rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm">
          <span className="font-mono text-label-lg text-on-surface">
            {coupon}
          </span>
          <button
            type="button"
            onClick={() => setCartCoupon("")}
            className="font-label text-label-sm text-secondary hover:underline"
          >
            Remove
          </button>
        </div>
        {result && (
          <p
            role={result.ok ? "status" : "alert"}
            className={`font-body text-body-sm ${result.ok ? "text-on-secondary-container" : "text-error"}`}
          >
            {result.message}
          </p>
        )}
      </div>
    );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const code = text.trim().toUpperCase();
        if (code) setCartCoupon(code);
        setText("");
      }}
      className="flex gap-gutter-sm"
    >
      <label htmlFor="coupon-code" className="sr-only">
        Coupon code
      </label>
      <input
        id="coupon-code"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Coupon code"
        maxLength={40}
        autoComplete="off"
        className="flex-1 min-w-0 rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-mono text-body-md uppercase placeholder:normal-case outline-none focus:border-secondary"
      />
      <button
        type="submit"
        className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90"
      >
        Apply
      </button>
    </form>
  );
}

function CartSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-page-margin py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
      <div className="lg:col-span-7 h-72 rounded-md bg-surface-container-low animate-pulse" />
      <div className="lg:col-span-5 h-96 rounded-md bg-surface-container-low animate-pulse" />
    </div>
  );
}
