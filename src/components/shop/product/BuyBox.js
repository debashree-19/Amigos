"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "@/components/ui/Icon";
import { addToCart, useCart } from "@/lib/cart-store";
import { formatInr } from "@/lib/format";
import { useModelChoice } from "./ModelChoice";

// Price, model choice, quantity and the buttons. `models` are the product's
// models on sale (priced and switched on). The chosen model is shared with the
// Models table (ModelChoiceProvider). `highlights` maps a model number to its
// description and key specs.
export default function BuyBox({
  models,
  highlights = {},
  productId,
  productTitle,
  productSlug,
}) {
  const { sku, setSku } = useModelChoice();
  const index = Math.max(
    0,
    models.findIndex((m) => m.sku === sku),
  );
  const model = models[index];
  // Quantity and the "added" note belong to the model they were set for.
  const [qtyFor, setQtyFor] = useState({ sku: model.sku, qty: 1 });
  const qty = qtyFor.sku === model.sku ? qtyFor.qty : 1;
  const setQty = (fn) =>
    setQtyFor({ sku: model.sku, qty: typeof fn === "function" ? fn(qty) : fn });
  const [addedFor, setAddedFor] = useState({ sku: "", text: "" });
  const added = addedFor.sku === model.sku ? addedFor.text : "";
  const setAdded = (text) => setAddedFor({ sku: model.sku, text });
  const cart = useCart();
  const info = highlights[model.sku];
  const inCart =
    cart.items.find((x) => x.productId === productId && x.sku === model.sku)
      ?.qty ?? 0;
  const canAdd = model.stock > 0 && inCart < Math.min(model.stock, 99);
  const maxQty = Math.max(1, Math.min(model.stock, 99));
  const pick = (i) => setSku(models[i].sku);

  function add() {
    const now = addToCart({
      productId,
      sku: model.sku,
      qty,
      max: model.stock,
    });
    setAdded(
      now - inCart < qty
        ? `Only ${model.stock} in stock: your cart now has ${now}.`
        : `Added to cart (${now} in cart).`,
    );
  }

  return (
    <div
      id="buy-box"
      className="rounded-md bg-secondary-container border-2 border-secondary p-gutter-lg flex flex-col gap-gutter-md scroll-mt-gutter-xl"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-gutter-sm">
        <div className="flex flex-wrap items-baseline gap-gutter-sm">
          <span
            aria-live="polite"
            className="font-display text-display-lg-mobile text-secondary tabular-nums"
          >
            {formatInr(model.price)}
          </span>
          {model.mrp && (
            <span className="font-body text-body-md text-on-surface-variant line-through tabular-nums">
              {formatInr(model.mrp)}
            </span>
          )}
          <span className="font-body text-body-sm text-on-secondary-container">
            Incl. {model.gstRate}% GST
          </span>
        </div>
        <span
          className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${
            model.stock > 0
              ? "bg-primary-container text-on-primary-container"
              : "bg-surface-container-high text-on-surface-variant"
          }`}
        >
          {model.stock > 0 ? "In stock" : "Out of stock"}
        </span>
      </div>

      {models.length > 1 && (
        <fieldset className="flex flex-col gap-gutter-xs">
          <legend className="font-label text-label-sm text-on-secondary-container uppercase mb-gutter-xs">
            Select Model
          </legend>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-sm">
            {models.map((m, i) => (
              <button
                key={m.id}
                type="button"
                onClick={() => pick(i)}
                aria-pressed={i === index}
                className={`px-gutter-sm py-gutter-xs rounded bg-surface text-on-surface font-label text-label-sm text-left ${
                  i === index
                    ? "border-2 border-secondary"
                    : "border border-outline-variant hover:border-secondary"
                } ${m.stock > 0 ? "" : "opacity-60"}`}
              >
                <span className="font-mono">{m.sku}</span>
                <br />
                <span className="text-secondary tabular-nums">
                  {formatInr(m.price)}
                </span>
                {m.stock > 0 ? "" : " · out of stock"}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      {models.length === 1 && (
        <p className="font-label text-label-sm text-on-secondary-container">
          MODEL: <span className="font-mono">{model.sku}</span>
        </p>
      )}
      {(info?.description || info?.specs.length > 0) && (
        <div className="rounded bg-surface border border-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
          {info.description && (
            <p className="font-body text-body-md text-on-surface">
              <span className="font-mono">{model.sku}</span>: {info.description}
            </p>
          )}
          {info.specs.length > 0 && (
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-sm">
              {info.specs.map((s) => (
                <div key={s.label} className="flex flex-col">
                  <dt className="font-label text-label-sm text-outline">
                    {s.label}
                  </dt>
                  <dd className="font-title text-title-md text-primary">
                    {s.value}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
        <div className="inline-flex items-center rounded border border-outline-variant bg-surface">
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={qty <= 1}
            aria-label="Decrease quantity"
            className="px-gutter-md py-gutter-sm text-on-surface hover:text-secondary font-title text-title-md disabled:opacity-40"
          >
            −
          </button>
          <output
            aria-live="polite"
            className="px-gutter-sm font-title text-title-md text-on-surface tabular-nums"
          >
            <span className="sr-only">Quantity </span>
            {qty}
          </output>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
            disabled={qty >= maxQty || model.stock === 0}
            aria-label="Increase quantity"
            className="px-gutter-md py-gutter-sm text-on-surface hover:text-secondary font-title text-title-md disabled:opacity-40"
          >
            +
          </button>
        </div>
        <button
          type="button"
          onClick={add}
          disabled={!canAdd}
          className="flex-1 inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-secondary text-on-secondary font-label text-label-lg shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <Icon name="shopping_bag" className="text-title-md" />
          {model.stock === 0
            ? "Out of Stock"
            : canAdd
              ? "Add to Cart"
              : "All in stock are in your cart"}
        </button>
        <Link
          href={`/contact?product=${encodeURIComponent(productSlug)}&model=${encodeURIComponent(model.sku)}`}
          aria-label={`Request a quote for ${productTitle}`}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-label-lg hover:opacity-90"
        >
          Request a Quote
        </Link>
      </div>
      {added && (
        <output className="flex flex-wrap items-center gap-gutter-sm font-body text-body-md text-on-secondary-container">
          <Icon name="check_circle" className="text-title-md text-secondary" />
          {added}
          <Link
            href="/cart"
            className="font-label text-label-lg text-secondary underline"
          >
            View cart
          </Link>
        </output>
      )}
    </div>
  );
}
