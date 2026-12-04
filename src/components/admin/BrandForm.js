"use client";

import Link from "next/link";
import FormAlert from "@/components/shop/FormAlert";
import SubmitButton from "@/components/ui/SubmitButton";
import TextField from "@/components/ui/TextField";
import ImageUploader from "./ImageUploader";
import { Card } from "./ui";
import { useFormAction } from "./useFormAction";

// Add / edit a brand. `action` is saveBrand bound to the id (or null).
export default function BrandForm({ action, initial, submitLabel }) {
  const [state, onSubmit, pending] = useFormAction(action);
  const v = state?.values ?? initial;
  const errors = state?.errors ?? {};

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-gutter-lg">
      <FormAlert message={state?.message} />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-gutter-lg">
        <Card className="xl:col-span-2 p-gutter-lg flex flex-col gap-gutter-md">
          <TextField
            label="Brand Name"
            name="name"
            defaultValue={v.name}
            error={errors.name}
            required
            maxLength={60}
          />
          <TextField
            label="Slug"
            name="slug"
            defaultValue={v.slug}
            error={errors.slug}
            hint="Used in web addresses. Leave empty to create it from the name."
            maxLength={120}
          />
          <label className="flex items-center gap-gutter-sm cursor-pointer">
            <input
              type="checkbox"
              name="isActive"
              defaultChecked={v.isActive}
              className="w-5 h-5 accent-primary"
            />
            <span className="font-label text-label-lg">Active</span>
          </label>
          <p className="font-body text-body-sm text-on-surface-variant">
            Switching a brand off hides its products from the store and from the
            brand choices for new products.
          </p>
        </Card>

        <Card className="p-gutter-lg flex flex-col gap-gutter-md">
          <ImageUploader
            name="logo"
            folder="brands"
            label="Brand Logo"
            defaultValue={initial.logo}
            error={errors.logo}
          />
        </Card>
      </div>

      <div className="flex items-center gap-gutter-md">
        <SubmitButton
          pending={pending}
          pendingText="Saving…"
          className="uppercase tracking-wide"
        >
          {submitLabel}
        </SubmitButton>
        <Link
          href="/admin/brands"
          className="font-label text-label-lg text-on-surface-variant hover:text-secondary"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
