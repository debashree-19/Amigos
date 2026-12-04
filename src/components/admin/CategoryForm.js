"use client";

import Link from "next/link";
import { useState } from "react";
import FormAlert from "@/components/shop/FormAlert";
import Icon from "@/components/ui/Icon";
import SubmitButton from "@/components/ui/SubmitButton";
import TextField from "@/components/ui/TextField";
import ImageUploader from "./ImageUploader";
import { Card } from "./ui";
import { useFormAction } from "./useFormAction";

const inputClass =
  "w-full rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface outline-none focus:border-secondary";

const emptySpec = {
  label: "",
  key: "",
  unit: "",
  type: "text",
  filterable: false,
};

// Add / edit a category. `action` is saveCategory bound to the id (or null).
// `parents` lists the categories this one may be placed under.
export default function CategoryForm({
  action,
  parents,
  initial,
  submitLabel,
}) {
  const [state, onSubmit, pending] = useFormAction(action);
  const v = state?.values ?? initial;
  const errors = state?.errors ?? {};
  const [specs, setSpecs] = useState(initial.specFields);

  const updateSpec = (i, patch) =>
    setSpecs((list) => list.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const moveSpec = (i, by) =>
    setSpecs((list) => {
      const next = [...list];
      [next[i], next[i + by]] = [next[i + by], next[i]];
      return next;
    });

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-gutter-lg">
      <FormAlert message={state?.message} />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-gutter-lg">
        <Card className="xl:col-span-2 p-gutter-lg flex flex-col gap-gutter-md">
          <TextField
            label="Category Name"
            name="name"
            defaultValue={v.name}
            error={errors.name}
            required
            maxLength={100}
          />
          <TextField
            label="Slug"
            name="slug"
            defaultValue={v.slug}
            error={errors.slug}
            hint="Used in the web address. Leave empty to create it from the name."
            maxLength={120}
          />
          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="field-parent"
              className="font-label text-label-lg text-on-surface"
            >
              Parent Category
            </label>
            <select
              id="field-parent"
              name="parent"
              defaultValue={v.parent ?? ""}
              className={`${inputClass} ${errors.parent ? "border-error" : ""}`}
            >
              <option value="">None (first-level category)</option>
              {parents.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.level === 2 ? "    — " : ""}
                  {p.name}
                </option>
              ))}
            </select>
            {errors.parent && (
              <p className="font-body text-body-sm text-error">
                {errors.parent}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="field-description"
              className="font-label text-label-lg text-on-surface"
            >
              Description
            </label>
            <textarea
              id="field-description"
              name="description"
              rows={4}
              maxLength={2000}
              defaultValue={v.description}
              className={inputClass}
            />
            {errors.description && (
              <p className="font-body text-body-sm text-error">
                {errors.description}
              </p>
            )}
          </div>
        </Card>

        <Card className="p-gutter-lg flex flex-col gap-gutter-md">
          <ImageUploader
            name="image"
            folder="categories"
            label="Category Image"
            defaultValue={initial.image}
            error={errors.image}
          />
          <TextField
            label="Sort Order"
            name="sortOrder"
            type="number"
            step={1}
            defaultValue={v.sortOrder}
            error={errors.sortOrder}
            hint="Lower numbers come first."
          />
          <label className="flex items-center gap-gutter-sm cursor-pointer">
            <input
              type="checkbox"
              name="isActive"
              defaultChecked={v.isActive}
              className="w-5 h-5 accent-primary"
            />
            <span className="font-label text-label-lg">
              Visible in the store
            </span>
          </label>
        </Card>
      </div>

      <Card className="p-gutter-lg flex flex-col gap-gutter-md">
        <div>
          <h2 className="font-title text-title-lg text-on-surface">
            Spec Fields
          </h2>
          <p className="font-body text-body-sm text-on-surface-variant">
            Specs that products in this category (and below it) fill in, e.g.
            Bandwidth (MHz) or Channels. They become rows on the Compare page;
            filterable ones become filters on the category page.
          </p>
        </div>
        <input type="hidden" name="specFields" value={JSON.stringify(specs)} />
        {errors.specFields && (
          <p role="alert" className="font-body text-body-sm text-error">
            {errors.specFields}
          </p>
        )}
        {specs.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full font-body text-body-md">
              <thead className="text-left font-label text-label-lg text-on-surface-variant">
                <tr>
                  <th className="py-gutter-xs pr-gutter-sm">Label</th>
                  <th className="py-gutter-xs pr-gutter-sm">Key</th>
                  <th className="py-gutter-xs pr-gutter-sm">Unit</th>
                  <th className="py-gutter-xs pr-gutter-sm">Type</th>
                  <th className="py-gutter-xs pr-gutter-sm">Filter</th>
                  <th className="py-gutter-xs" />
                </tr>
              </thead>
              <tbody>
                {specs.map((s, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: rows have no stable id until saved
                  <tr key={i}>
                    <td className="py-gutter-xs pr-gutter-sm min-w-40">
                      <input
                        aria-label="Label"
                        value={s.label}
                        onChange={(e) =>
                          updateSpec(i, { label: e.target.value })
                        }
                        placeholder="Bandwidth"
                        className={inputClass}
                      />
                    </td>
                    <td className="py-gutter-xs pr-gutter-sm min-w-36">
                      <input
                        aria-label="Key"
                        value={s.key}
                        onChange={(e) => updateSpec(i, { key: e.target.value })}
                        placeholder="auto"
                        className={`${inputClass} font-mono`}
                      />
                    </td>
                    <td className="py-gutter-xs pr-gutter-sm min-w-24">
                      <input
                        aria-label="Unit"
                        value={s.unit}
                        onChange={(e) =>
                          updateSpec(i, { unit: e.target.value })
                        }
                        placeholder="MHz"
                        className={inputClass}
                      />
                    </td>
                    <td className="py-gutter-xs pr-gutter-sm">
                      <select
                        aria-label="Type"
                        value={s.type}
                        onChange={(e) =>
                          updateSpec(i, { type: e.target.value })
                        }
                        className={inputClass}
                      >
                        <option value="text">Text</option>
                        <option value="number">Number</option>
                      </select>
                    </td>
                    <td className="py-gutter-xs pr-gutter-sm text-center">
                      <input
                        type="checkbox"
                        aria-label="Filterable"
                        checked={s.filterable}
                        onChange={(e) =>
                          updateSpec(i, { filterable: e.target.checked })
                        }
                        className="w-5 h-5 accent-primary"
                      />
                    </td>
                    <td className="py-gutter-xs whitespace-nowrap">
                      <button
                        type="button"
                        aria-label="Move up"
                        disabled={i === 0}
                        onClick={() => moveSpec(i, -1)}
                        className="w-8 h-8 rounded-full hover:bg-surface-container disabled:opacity-30"
                      >
                        <Icon name="arrow_upward" className="text-title-md" />
                      </button>
                      <button
                        type="button"
                        aria-label="Move down"
                        disabled={i === specs.length - 1}
                        onClick={() => moveSpec(i, 1)}
                        className="w-8 h-8 rounded-full hover:bg-surface-container disabled:opacity-30"
                      >
                        <Icon name="arrow_downward" className="text-title-md" />
                      </button>
                      <button
                        type="button"
                        aria-label="Remove"
                        onClick={() =>
                          setSpecs((list) => list.filter((_, j) => j !== i))
                        }
                        className="w-8 h-8 rounded-full text-error hover:bg-error/10"
                      >
                        <Icon name="close" className="text-title-md" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div>
          <button
            type="button"
            onClick={() => setSpecs((list) => [...list, { ...emptySpec }])}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded border border-outline-variant font-label text-label-lg hover:border-secondary hover:text-secondary"
          >
            <Icon name="add" className="text-title-md" />
            Add spec field
          </button>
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
          href="/admin/categories"
          className="font-label text-label-lg text-on-surface-variant hover:text-secondary"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
