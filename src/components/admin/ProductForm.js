"use client";

import Link from "next/link";
import { useState } from "react";
import FormAlert from "@/components/shop/FormAlert";
import Icon from "@/components/ui/Icon";
import SubmitButton from "@/components/ui/SubmitButton";
import TextField from "@/components/ui/TextField";
import CategoryCascade from "./CategoryCascade";
import ProductImages from "./ProductImages";
import { Card } from "./ui";
import { useFormAction } from "./useFormAction";

const inputClass =
  "w-full rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface outline-none focus:border-secondary";
const cellInput =
  "w-full rounded border bg-surface px-gutter-sm py-1.5 font-body text-body-md outline-none focus:border-secondary";

const newVariant = () => ({
  sku: "",
  price: "",
  mrp: "",
  stock: "0",
  gstRate: "18",
  hsn: "",
  isEnabled: true,
});

function FieldError({ message }) {
  return message ? (
    <p className="font-body text-body-sm text-error">{message}</p>
  ) : null;
}

function Label({ htmlFor, children }) {
  return (
    <label
      htmlFor={htmlFor}
      className="font-label text-label-lg text-on-surface"
    >
      {children}
    </label>
  );
}

// Add / edit a product. `action` is saveProduct bound to the id (or null).
export default function ProductForm({
  action,
  initial,
  brands,
  categories,
  back,
  sourceUrl,
  submitLabel,
}) {
  const [state, onSubmit, pending] = useFormAction(action);
  const v = state?.values ?? initial;
  const errors = state?.errors ?? {};

  const [category, setCategory] = useState(initial.category);
  const [images, setImages] = useState(initial.images);
  const [variants, setVariants] = useState(initial.variants);
  const [specs, setSpecs] = useState(initial.specs);
  const [extraSpecs, setExtraSpecs] = useState(initial.extraSpecs);

  const specFields =
    categories.find((c) => c.id === category)?.specFields ?? [];
  const setVariant = (i, patch) =>
    setVariants((list) =>
      list.map((x, j) => (j === i ? { ...x, ...patch } : x)),
    );
  const variantErrors = Object.keys(errors).some((k) =>
    k.startsWith("variants"),
  );

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-gutter-lg">
      <FormAlert message={state?.message} />
      <input type="hidden" name="back" value={back} />
      <input type="hidden" name="images" value={JSON.stringify(images)} />
      <input type="hidden" name="variants" value={JSON.stringify(variants)} />
      <input type="hidden" name="specs" value={JSON.stringify(specs)} />
      <input
        type="hidden"
        name="extraSpecs"
        value={JSON.stringify(extraSpecs)}
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-gutter-lg">
        <Card className="xl:col-span-2 p-gutter-lg flex flex-col gap-gutter-md">
          <TextField
            label="Product Name"
            name="title"
            defaultValue={v.title}
            error={errors.title}
            required
            maxLength={200}
          />
          <TextField
            label="Slug"
            name="slug"
            defaultValue={v.slug}
            error={errors.slug}
            hint="Used in the product's web address. Leave empty to create it from the name."
            maxLength={120}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <Label htmlFor="field-brand">Brand</Label>
              <select
                id="field-brand"
                name="brand"
                defaultValue={v.brand}
                required
                className={`${inputClass} ${errors.brand ? "border-error" : ""}`}
              >
                <option value="">Choose a brand</option>
                {brands
                  .filter((b) => b.isActive || b.id === initial.brand)
                  .map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                      {b.isActive ? "" : " (switched off)"}
                    </option>
                  ))}
              </select>
              <FieldError message={errors.brand} />
            </div>
          </div>
          <fieldset className="flex flex-col gap-gutter-xs">
            <legend className="font-label text-label-lg text-on-surface mb-gutter-xs">
              Category
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
              <CategoryCascade
                name="category"
                defaultValue={initial.category}
                categories={categories}
                picking
                onChange={setCategory}
                className={`${inputClass} ${errors.category ? "border-error" : ""}`}
              />
            </div>
            <FieldError message={errors.category} />
          </fieldset>
          <div className="flex flex-col gap-gutter-xs">
            <Label htmlFor="field-shortDescription">Short Description</Label>
            <textarea
              id="field-shortDescription"
              name="shortDescription"
              rows={2}
              maxLength={500}
              defaultValue={v.shortDescription}
              className={inputClass}
            />
            <FieldError message={errors.shortDescription} />
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <Label htmlFor="field-description">Description</Label>
            <textarea
              id="field-description"
              name="description"
              rows={8}
              maxLength={20000}
              defaultValue={v.description}
              className={inputClass}
            />
            <p className="font-body text-body-sm text-on-surface-variant">
              HTML, as published on the manufacturer's website. Scripts and
              styling are removed when saved.
            </p>
            <FieldError message={errors.description} />
          </div>
        </Card>

        <Card className="p-gutter-lg flex flex-col gap-gutter-md self-start">
          <label className="flex items-start gap-gutter-sm cursor-pointer">
            <input
              type="checkbox"
              name="isEnabled"
              defaultChecked={v.isEnabled}
              className="mt-0.5 w-5 h-5 accent-primary"
            />
            <span>
              <span className="block font-label text-label-lg">Enabled</span>
              <span className="block font-body text-body-sm text-on-surface-variant">
                Shown in the store once at least one model has a price.
              </span>
            </span>
          </label>
          <label className="flex items-start gap-gutter-sm cursor-pointer">
            <input
              type="checkbox"
              name="isObsolete"
              defaultChecked={v.isObsolete}
              className="mt-0.5 w-5 h-5 accent-primary"
            />
            <span>
              <span className="block font-label text-label-lg">Obsolete</span>
              <span className="block font-body text-body-sm text-on-surface-variant">
                Discontinued by the manufacturer. For your reference.
              </span>
            </span>
          </label>
          <label className="flex items-start gap-gutter-sm cursor-pointer">
            <input
              type="checkbox"
              name="isBestSeller"
              defaultChecked={v.isBestSeller}
              className="mt-0.5 w-5 h-5 accent-primary"
            />
            <span>
              <span className="block font-label text-label-lg">
                Best Seller
              </span>
              <span className="block font-body text-body-sm text-on-surface-variant">
                Shown in Best Sellers on the home page while it is on sale.
              </span>
            </span>
          </label>
          {sourceUrl && (
            <a
              href={sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-label text-label-lg text-primary hover:text-secondary"
            >
              <Icon name="open_in_new" className="text-title-md" />
              Manufacturer's page
            </a>
          )}
        </Card>
      </div>

      <Card className="p-gutter-lg flex flex-col gap-gutter-md">
        <h2 className="font-title text-title-lg text-on-surface">Images</h2>
        <ProductImages
          images={images}
          onChange={setImages}
          error={errors.images}
        />
      </Card>

      <Card className="p-gutter-lg flex flex-col gap-gutter-md">
        <div>
          <h2 className="font-title text-title-lg text-on-surface">
            Models & Prices
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            Each model is sold separately. Prices include GST. A model without a
            price is not sold.
          </p>
        </div>
        {(errors.variants || variantErrors) && (
          <p role="alert" className="font-body text-body-sm text-error">
            {errors.variants ?? "Please fix the highlighted models."}
          </p>
        )}
        <div className="overflow-x-auto">
          <table className="w-full font-body text-body-md">
            <thead className="text-left font-label text-label-lg text-on-surface-variant">
              <tr>
                <th className="py-gutter-xs pr-gutter-sm">Model number</th>
                <th className="py-gutter-xs pr-gutter-sm">Price ₹</th>
                <th className="py-gutter-xs pr-gutter-sm">MRP ₹</th>
                <th className="py-gutter-xs pr-gutter-sm">Stock</th>
                <th className="py-gutter-xs pr-gutter-sm">GST %</th>
                <th className="py-gutter-xs pr-gutter-sm">HSN</th>
                <th className="py-gutter-xs pr-gutter-sm">On sale</th>
                <th className="py-gutter-xs" />
              </tr>
            </thead>
            <tbody>
              {variants.map((row, i) => {
                const err = (f) => errors[`variants.${i}.${f}`];
                const field = (f, props = {}) => (
                  <td className="py-gutter-xs pr-gutter-sm align-top">
                    <input
                      aria-label={`${f} for model ${i + 1}`}
                      value={row[f]}
                      onChange={(e) => setVariant(i, { [f]: e.target.value })}
                      className={`${cellInput} ${err(f) ? "border-error" : "border-outline-variant"}`}
                      {...props}
                    />
                    <FieldError message={err(f)} />
                  </td>
                );
                return (
                  <tr key={row._id ?? `new-${i}`}>
                    {field("sku", {
                      className: `${cellInput} font-mono min-w-36 ${err("sku") ? "border-error" : "border-outline-variant"}`,
                    })}
                    {field("price", {
                      inputMode: "decimal",
                      placeholder: "Not priced",
                      className: `${cellInput} min-w-28 ${err("price") ? "border-error" : "border-outline-variant"}`,
                    })}
                    {field("mrp", {
                      inputMode: "decimal",
                      className: `${cellInput} min-w-28 ${err("mrp") ? "border-error" : "border-outline-variant"}`,
                    })}
                    {field("stock", {
                      inputMode: "numeric",
                      className: `${cellInput} w-20 ${err("stock") ? "border-error" : "border-outline-variant"}`,
                    })}
                    {field("gstRate", {
                      inputMode: "decimal",
                      className: `${cellInput} w-16 ${err("gstRate") ? "border-error" : "border-outline-variant"}`,
                    })}
                    {field("hsn", {
                      inputMode: "numeric",
                      className: `${cellInput} w-28 ${err("hsn") ? "border-error" : "border-outline-variant"}`,
                    })}
                    <td className="py-gutter-xs pr-gutter-sm align-top text-center">
                      <input
                        type="checkbox"
                        aria-label={`Model ${i + 1} on sale`}
                        checked={row.isEnabled}
                        onChange={(e) =>
                          setVariant(i, { isEnabled: e.target.checked })
                        }
                        className="mt-2 w-5 h-5 accent-primary"
                      />
                    </td>
                    <td className="py-gutter-xs align-top">
                      <button
                        type="button"
                        aria-label={`Remove model ${i + 1}`}
                        disabled={variants.length === 1}
                        onClick={() =>
                          setVariants((list) => list.filter((_, j) => j !== i))
                        }
                        className="w-8 h-8 rounded-full text-error hover:bg-error/10 disabled:opacity-30"
                      >
                        <Icon name="close" className="text-title-md" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div>
          <button
            type="button"
            onClick={() => setVariants((list) => [...list, newVariant()])}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded border border-outline-variant font-label text-label-lg hover:border-secondary hover:text-secondary"
          >
            <Icon name="add" className="text-title-md" />
            Add model
          </button>
        </div>
      </Card>

      <Card className="p-gutter-lg flex flex-col gap-gutter-md">
        <div>
          <h2 className="font-title text-title-lg text-on-surface">
            Specifications
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            {specFields.length
              ? "These fields come from the category and are used on the Compare page and in filters."
              : "This category has no spec fields yet; add them in the category's settings. You can still add specs below."}
          </p>
        </div>
        {specFields.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
            {specFields.map((f) => (
              <div key={f.key} className="flex flex-col gap-gutter-xs">
                <Label htmlFor={`spec-${f.key}`}>
                  {f.label}
                  {f.unit ? ` (${f.unit})` : ""}
                </Label>
                <input
                  id={`spec-${f.key}`}
                  value={specs[f.key] ?? ""}
                  inputMode={f.type === "number" ? "decimal" : undefined}
                  onChange={(e) =>
                    setSpecs((s) => ({ ...s, [f.key]: e.target.value }))
                  }
                  maxLength={200}
                  className={`${inputClass} ${errors[`specs.${f.key}`] ? "border-error" : ""}`}
                />
                <FieldError message={errors[`specs.${f.key}`]} />
              </div>
            ))}
          </div>
        )}
        <div className="flex flex-col gap-gutter-sm">
          <h3 className="font-label text-label-lg text-on-surface">
            Other specs
          </h3>
          {extraSpecs.map((s, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: rows have no id
            <div key={i} className="flex flex-wrap items-start gap-gutter-sm">
              <div className="w-full sm:w-64">
                <input
                  aria-label={`Spec ${i + 1} label`}
                  value={s.label}
                  placeholder="e.g. Weight"
                  maxLength={80}
                  onChange={(e) =>
                    setExtraSpecs((list) =>
                      list.map((x, j) =>
                        j === i ? { ...x, label: e.target.value } : x,
                      ),
                    )
                  }
                  className={`${inputClass} ${errors[`extraSpecs.${i}.label`] ? "border-error" : ""}`}
                />
                <FieldError message={errors[`extraSpecs.${i}.label`]} />
              </div>
              <div className="flex-1 min-w-48">
                <input
                  aria-label={`Spec ${i + 1} value`}
                  value={s.value}
                  placeholder="e.g. 2.5 kg"
                  maxLength={300}
                  onChange={(e) =>
                    setExtraSpecs((list) =>
                      list.map((x, j) =>
                        j === i ? { ...x, value: e.target.value } : x,
                      ),
                    )
                  }
                  className={`${inputClass} ${errors[`extraSpecs.${i}.value`] ? "border-error" : ""}`}
                />
                <FieldError message={errors[`extraSpecs.${i}.value`]} />
              </div>
              <button
                type="button"
                aria-label={`Remove spec ${i + 1}`}
                onClick={() =>
                  setExtraSpecs((list) => list.filter((_, j) => j !== i))
                }
                className="w-10 h-10 rounded-full text-error hover:bg-error/10"
              >
                <Icon name="close" className="text-title-md" />
              </button>
            </div>
          ))}
          <div>
            <button
              type="button"
              onClick={() =>
                setExtraSpecs((list) => [...list, { label: "", value: "" }])
              }
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded border border-outline-variant font-label text-label-lg hover:border-secondary hover:text-secondary"
            >
              <Icon name="add" className="text-title-md" />
              Add spec
            </button>
          </div>
        </div>
      </Card>

      <Card className="p-gutter-lg flex flex-col gap-gutter-md">
        <div>
          <h2 className="font-title text-title-lg text-on-surface">
            Search Engine Listing
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            Optional. Leave empty to use the product name and short description.
          </p>
        </div>
        <TextField
          label="SEO Title"
          name="seoTitle"
          defaultValue={v.seoTitle}
          error={errors.seoTitle}
          maxLength={120}
        />
        <div className="flex flex-col gap-gutter-xs">
          <Label htmlFor="field-seoDescription">SEO Description</Label>
          <textarea
            id="field-seoDescription"
            name="seoDescription"
            rows={2}
            maxLength={320}
            defaultValue={v.seoDescription}
            className={inputClass}
          />
          <FieldError message={errors.seoDescription} />
        </div>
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
          href={back ? `/admin/products?${back}` : "/admin/products"}
          className="font-label text-label-lg text-on-surface-variant hover:text-secondary"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
