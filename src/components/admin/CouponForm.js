"use client";

import Link from "next/link";
import { useState } from "react";
import FormAlert from "@/components/shop/FormAlert";
import SubmitButton from "@/components/ui/SubmitButton";
import TextField from "@/components/ui/TextField";
import PickList from "./PickList";
import { Card } from "./ui";
import { useFormAction } from "./useFormAction";

const APPLIES_TO = [
  { value: "all", label: "Everything" },
  { value: "categories", label: "Categories" },
  { value: "brands", label: "Brands" },
  { value: "products", label: "Products" },
];

function FieldError({ message }) {
  return message ? (
    <p className="font-body text-body-sm text-error">{message}</p>
  ) : null;
}

function Check({ name, defaultChecked, title, hint }) {
  return (
    <label className="flex items-start gap-gutter-sm cursor-pointer">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="mt-0.5 w-5 h-5 accent-primary"
      />
      <span>
        <span className="block font-label text-label-lg">{title}</span>
        <span className="block font-body text-body-sm text-on-surface-variant">
          {hint}
        </span>
      </span>
    </label>
  );
}

// Add / edit a coupon. `action` is saveCoupon bound to the id (or null).
// `options` holds the categories, brands and products it can be limited to.
export default function CouponForm({
  action,
  initial,
  options,
  usedCount,
  submitLabel,
}) {
  const [state, onSubmit, pending] = useFormAction(action);
  const v = state?.values ?? initial;
  const errors = state?.errors ?? {};

  const [type, setType] = useState(initial.type);
  const [appliesTo, setAppliesTo] = useState(initial.appliesTo);
  const [picked, setPicked] = useState({
    categories: initial.categories,
    brands: initial.brands,
    products: initial.products,
  });

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-gutter-lg">
      <FormAlert message={state?.message} />
      {Object.entries(picked).map(([k, list]) => (
        <input key={k} type="hidden" name={k} value={JSON.stringify(list)} />
      ))}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-gutter-lg">
        <Card className="xl:col-span-2 p-gutter-lg flex flex-col gap-gutter-md">
          <TextField
            label="Coupon Code"
            name="code"
            defaultValue={v.code}
            error={errors.code}
            hint="What the customer types, e.g. WELCOME10. Letters are stored in capitals."
            required
            maxLength={30}
            autoCapitalize="characters"
            className="[&_input]:font-mono [&_input]:uppercase"
          />
          <TextField
            label="Description"
            name="description"
            defaultValue={v.description}
            error={errors.description}
            hint="Optional. A note about the offer, e.g. Diwali sale."
            maxLength={300}
          />

          <fieldset className="flex flex-col gap-gutter-xs">
            <legend className="font-label text-label-lg text-on-surface mb-gutter-xs">
              Discount
            </legend>
            <div className="flex flex-wrap gap-gutter-md">
              {[
                ["percent", "Percentage (%)"],
                ["fixed", "Fixed amount (₹)"],
              ].map(([value, label]) => (
                <label
                  key={value}
                  className="flex items-center gap-gutter-xs cursor-pointer font-body text-body-md"
                >
                  <input
                    type="radio"
                    name="type"
                    value={value}
                    checked={type === value}
                    onChange={() => setType(value)}
                    className="w-4 h-4 accent-primary"
                  />
                  {label}
                </label>
              ))}
            </div>
            <FieldError message={errors.type} />
          </fieldset>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <TextField
              label={type === "percent" ? "Discount %" : "Discount ₹"}
              name="value"
              defaultValue={v.value}
              error={errors.value}
              inputMode="decimal"
              required
              placeholder={type === "percent" ? "e.g. 10" : "e.g. 500"}
            />
            {type === "percent" && (
              <TextField
                label="Maximum discount ₹"
                name="maxDiscount"
                defaultValue={v.maxDiscount}
                error={errors.maxDiscount}
                inputMode="decimal"
                hint="Optional cap, e.g. 2000. Empty = no cap."
              />
            )}
            <TextField
              label="Minimum order value ₹"
              name="minOrderValue"
              defaultValue={v.minOrderValue}
              error={errors.minOrderValue}
              inputMode="decimal"
              hint="Optional. Cart total (incl. GST) needed to use it."
            />
          </div>
          <p className="font-body text-body-sm text-on-surface-variant">
            Prices include GST, so the discount comes off the GST-inclusive
            price. A fixed discount never exceeds the value of the items it
            applies to.
          </p>
        </Card>

        <Card className="p-gutter-lg flex flex-col gap-gutter-md self-start">
          <Check
            name="isEnabled"
            defaultChecked={v.isEnabled}
            title="Enabled"
            hint="Switch off to stop the code working at once."
          />
          <Check
            name="firstOrderOnly"
            defaultChecked={v.firstOrderOnly}
            title="First order only"
            hint="Only for customers who have never placed a paid order."
          />
          {usedCount > 0 && (
            <p className="font-body text-body-sm text-on-surface-variant">
              Used {usedCount} time(s) so far.
            </p>
          )}
        </Card>
      </div>

      <Card className="p-gutter-lg flex flex-col gap-gutter-md">
        <div>
          <h2 className="font-title text-title-lg text-on-surface">
            Validity & limits
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            Times are Indian time (IST). Leave any field empty for no limit.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <TextField
            label="Starts"
            name="startsAt"
            type="datetime-local"
            defaultValue={v.startsAt}
            error={errors.startsAt}
          />
          <TextField
            label="Expires"
            name="expiresAt"
            type="datetime-local"
            defaultValue={v.expiresAt}
            error={errors.expiresAt}
          />
          <TextField
            label="Total uses"
            name="usageLimit"
            defaultValue={v.usageLimit}
            error={errors.usageLimit}
            inputMode="numeric"
            hint="Across all customers."
          />
          <TextField
            label="Uses per customer"
            name="perUserLimit"
            defaultValue={v.perUserLimit}
            error={errors.perUserLimit}
            inputMode="numeric"
            hint="Empty = 1."
          />
        </div>
      </Card>

      <Card className="p-gutter-lg flex flex-col gap-gutter-md">
        <div>
          <h2 className="font-title text-title-lg text-on-surface">
            Applies to
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            The discount is worked out on the matching items in the cart only. A
            category includes everything below it.
          </p>
        </div>
        <div className="flex flex-wrap gap-gutter-md">
          {APPLIES_TO.map((o) => (
            <label
              key={o.value}
              className="flex items-center gap-gutter-xs cursor-pointer font-body text-body-md"
            >
              <input
                type="radio"
                name="appliesTo"
                value={o.value}
                checked={appliesTo === o.value}
                onChange={() => setAppliesTo(o.value)}
                className="w-4 h-4 accent-primary"
              />
              {o.label}
            </label>
          ))}
        </div>
        <FieldError message={errors.appliesTo} />
        {appliesTo !== "all" && (
          <PickList
            key={appliesTo}
            label={appliesTo}
            options={options[appliesTo]}
            selected={picked[appliesTo]}
            onChange={(list) => setPicked((p) => ({ ...p, [appliesTo]: list }))}
          />
        )}
      </Card>

      <div className="flex items-center gap-gutter-md">
        <SubmitButton
          pending={pending}
          pendingText="Saving…"
          className="uppercase tracking-wide"
        >
          {submitLabel}
        </SubmitButton>
        <Link
          href="/admin/coupons"
          className="font-label text-label-lg text-on-surface-variant hover:text-secondary"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
