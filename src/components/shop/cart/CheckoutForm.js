"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { placeOrder } from "@/app/(shop)/checkout/actions";
import { useFormAction } from "@/components/admin/useFormAction";
import FormAlert from "@/components/shop/FormAlert";
import Icon from "@/components/ui/Icon";
import { site } from "@/config/site";
import { useCart } from "@/lib/cart-store";
import { formatInr } from "@/lib/format";
import { INDIAN_STATES } from "@/lib/india";
import { useHydrated, usePricedCart } from "./usePricedCart";

const input =
  "w-full rounded border border-outline-variant bg-surface-container-low px-gutter-md py-gutter-sm font-body text-body-md text-on-surface outline-none focus:border-secondary";

// Delivery address and GST details, with the order summary beside them.
// `defaults` pre-fills the form (from the customer's last order).
export default function CheckoutForm({ defaults, email }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const cart = useCart();
  const [state, setState] = useState(defaults.state);
  const { data, error } = usePricedCart(cart, state);
  const [result, onSubmit, pending] = useFormAction(placeOrder);
  const f = result?.fields ?? {};

  useEffect(() => {
    if (result?.orderNumber) router.push(`/order/${result.orderNumber}?pay=1`);
  }, [result, router]);

  if (!hydrated || (cart.items.length && !data && !error))
    return (
      <div className="max-w-7xl mx-auto px-page-margin py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl">
        <div className="lg:col-span-7 h-96 rounded-md bg-surface-container-low animate-pulse" />
        <div className="lg:col-span-5 h-96 rounded-md bg-surface-container-low animate-pulse" />
      </div>
    );

  const blocked =
    !data || data.count === 0 || data.lines.some((l) => l.problem);
  if (!cart.items.length || blocked)
    return (
      <div className="max-w-7xl mx-auto px-page-margin py-section flex flex-col items-center gap-gutter-md text-center">
        <h2 className="font-headline text-headline-md text-primary">
          {cart.items.length
            ? "Some items in your cart can't be bought right now"
            : "Your cart is empty"}
        </h2>
        <Link
          href={cart.items.length ? "/cart" : "/products"}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90"
        >
          {cart.items.length ? "Review Cart" : "Shop Instruments"}
        </Link>
      </div>
    );

  const sameState = data.interState === false;

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="max-w-7xl mx-auto px-page-margin py-section grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start"
    >
      <input type="hidden" name="cart" value={JSON.stringify(cart)} />
      <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
        <FormAlert message={result?.error || error} />
        {result?.cartChanged && (
          <Link
            href="/cart"
            className="font-label text-label-lg text-secondary underline"
          >
            Review your cart
          </Link>
        )}

        <fieldset className="bg-surface border border-outline-variant rounded-md p-gutter-lg grid grid-cols-1 sm:grid-cols-2 gap-gutter-md shadow-sm">
          <legend className="sr-only">Delivery address</legend>
          <h2 className="sm:col-span-2 font-headline text-headline-md text-primary">
            Delivery Address
          </h2>
          <Field
            name="fullName"
            label="Full name"
            autoComplete="name"
            defaultValue={defaults.fullName}
            error={f.fullName}
          />
          <Field
            name="phone"
            label="Mobile number"
            type="tel"
            autoComplete="tel"
            defaultValue={defaults.phone}
            error={f.phone}
          />
          <Field
            name="line1"
            label="Address (building, street)"
            autoComplete="address-line1"
            defaultValue={defaults.line1}
            error={f.line1}
            wide
          />
          <Field
            name="line2"
            label="Area, landmark (optional)"
            autoComplete="address-line2"
            defaultValue={defaults.line2}
            error={f.line2}
            wide
          />
          <Field
            name="city"
            label="City"
            autoComplete="address-level2"
            defaultValue={defaults.city}
            error={f.city}
          />
          <Field
            name="pincode"
            label="PIN code"
            inputMode="numeric"
            autoComplete="postal-code"
            defaultValue={defaults.pincode}
            error={f.pincode}
          />
          <div className="sm:col-span-2 flex flex-col gap-gutter-xs">
            <label
              htmlFor="state"
              className="font-label text-label-sm text-on-surface"
            >
              State
            </label>
            <select
              id="state"
              name="state"
              value={state}
              onChange={(e) => setState(e.target.value)}
              autoComplete="address-level1"
              aria-invalid={Boolean(f.state)}
              aria-describedby={f.state ? "state-error" : undefined}
              className={input}
            >
              <option value="">Choose state</option>
              {INDIAN_STATES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <FieldError id="state-error" message={f.state} />
          </div>
          <p className="sm:col-span-2 font-body text-body-sm text-on-surface-variant">
            Order updates go to {email}.
          </p>
        </fieldset>

        <fieldset className="bg-surface border border-outline-variant rounded-md p-gutter-lg grid grid-cols-1 sm:grid-cols-2 gap-gutter-md shadow-sm">
          <legend className="sr-only">GST tax invoice</legend>
          <div className="sm:col-span-2 flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-primary">
              GST Tax Invoice
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              Optional. Add your company&apos;s GSTIN to claim input tax credit.
            </p>
          </div>
          <Field
            name="company"
            label="Company / organisation"
            autoComplete="organization"
            defaultValue={defaults.company}
            error={f.company}
          />
          <Field
            name="gstin"
            label="GSTIN"
            defaultValue={defaults.gstin}
            error={f.gstin}
            className="font-mono uppercase"
            maxLength={15}
          />
        </fieldset>
      </div>

      <aside className="lg:col-span-5 lg:sticky lg:top-40">
        <div className="rounded-md bg-secondary-container border-2 border-secondary p-gutter-lg flex flex-col gap-gutter-lg shadow-md">
          <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-sm">
            <h2 className="font-headline text-headline-md text-on-secondary-container">
              Order Summary
            </h2>
            <Link
              href="/cart"
              className="font-label text-label-sm text-secondary hover:underline"
            >
              Edit cart
            </Link>
          </div>

          <ul className="flex flex-col gap-gutter-sm font-body text-body-sm text-on-secondary-container">
            {data.lines.map((l) => (
              <li
                key={`${l.productId}:${l.sku}`}
                className="flex justify-between gap-gutter-md"
              >
                <span className="min-w-0">
                  {l.title}{" "}
                  <span className="font-mono">
                    ({l.sku}) × {l.qty}
                  </span>
                </span>
                <span className="tabular-nums whitespace-nowrap">
                  {formatInr(l.lineTotal)}
                </span>
              </li>
            ))}
          </ul>

          <dl className="flex flex-col gap-gutter-sm font-body text-body-md text-on-secondary-container border-t border-outline-variant pt-gutter-md">
            <Row
              label={`Items (${data.count})`}
              value={formatInr(data.subtotal)}
            />
            {data.discount > 0 && (
              <Row
                label={`Coupon ${data.coupon.code}`}
                value={`− ${formatInr(data.discount)}`}
                strong
              />
            )}
            <Row
              label="Taxable value (excl. GST)"
              value={formatInr(data.taxable)}
            />
            {data.interState === null ? (
              <Row label="GST" value={formatInr(data.gst)} />
            ) : sameState ? (
              <>
                <Row label="CGST" value={formatInr(data.cgst)} />
                <Row label="SGST" value={formatInr(data.sgst)} />
              </>
            ) : (
              <Row label="IGST" value={formatInr(data.igst)} />
            )}
            <Row
              label="Shipping"
              value={data.shipping ? formatInr(data.shipping) : "Free"}
            />
          </dl>

          <div className="border-t border-outline-variant pt-gutter-md flex items-baseline justify-between">
            <span className="font-headline text-headline-md text-on-secondary-container">
              Total Payable
            </span>
            <span className="font-display text-display-lg-mobile text-secondary tabular-nums">
              {formatInr(data.total)}
            </span>
          </div>

          <button
            type="submit"
            disabled={pending}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90 shadow-md disabled:opacity-60"
          >
            <Icon name="lock" className="text-title-md" />
            {pending
              ? "Placing order..."
              : `Place Order · ${formatInr(data.total)}`}
          </button>
          <p className="font-body text-body-sm text-on-secondary-container">
            {data.interState === null
              ? "Choose the delivery state to see the GST split."
              : sameState
                ? `Delivery within ${site.address.state}: CGST + SGST.`
                : `Delivery outside ${site.address.state}: IGST.`}{" "}
            Every order comes with a GST tax invoice.
          </p>
        </div>
      </aside>
    </form>
  );
}

function Field({ name, label, error, wide, className = "", ...rest }) {
  return (
    <div
      className={`flex flex-col gap-gutter-xs ${wide ? "sm:col-span-2" : ""}`}
    >
      <label
        htmlFor={name}
        className="font-label text-label-sm text-on-surface"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        className={`${input} ${className}`}
        {...rest}
      />
      <FieldError id={`${name}-error`} message={error} />
    </div>
  );
}

function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} className="font-body text-body-sm text-error">
      {message}
    </p>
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
