"use client";

import Link from "next/link";
import FormAlert from "@/components/shop/FormAlert";
import SubmitButton from "@/components/ui/SubmitButton";
import TextField from "@/components/ui/TextField";
import ImageUploader from "./ImageUploader";
import { Card } from "./ui";
import { useFormAction } from "./useFormAction";

const inputClass =
  "w-full rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface outline-none transition-colors focus:border-secondary";

// Add / edit a home page slide. `action` is saveBanner bound to the id (or null).
export default function BannerForm({ action, initial, submitLabel }) {
  const [state, onSubmit, pending] = useFormAction(action);
  const v = state?.values ?? initial;
  const errors = state?.errors ?? {};

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-gutter-lg">
      <FormAlert message={state?.message} />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-gutter-lg">
        <Card className="xl:col-span-2 p-gutter-lg flex flex-col gap-gutter-md">
          <p className="font-body text-body-sm text-on-surface-variant">
            The text is shown over the left of the image: the first heading line
            in green, the second in orange, then the text in black. Leave it all
            empty if the image already has its own text.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <TextField
              label="Heading, first line (green)"
              name="heading"
              defaultValue={v.heading}
              error={errors.heading}
              hint="For example: A Legacy of Trust."
              maxLength={80}
            />
            <TextField
              label="Heading, second line (orange)"
              name="highlight"
              defaultValue={v.highlight}
              error={errors.highlight}
              hint="For example: A Vision for Tomorrow."
              maxLength={80}
            />
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="field-text"
              className="font-label text-label-lg text-on-surface"
            >
              Text
            </label>
            <textarea
              id="field-text"
              name="text"
              rows={3}
              maxLength={300}
              defaultValue={v.text}
              className={`${inputClass} ${errors.text ? "border-error" : ""}`}
            />
            {errors.text && (
              <p className="font-body text-body-sm text-error">{errors.text}</p>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            <TextField
              label="Button Label"
              name="buttonLabel"
              defaultValue={v.buttonLabel}
              error={errors.buttonLabel}
              hint="For example: Shop Oscilloscopes"
              maxLength={40}
            />
            <TextField
              label="Link"
              name="link"
              defaultValue={v.link}
              error={errors.link}
              hint="A page like /category/oscilloscopes. With no button, the whole slide links here."
              maxLength={500}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md items-start">
            <TextField
              label="Order"
              name="sortOrder"
              type="number"
              min={0}
              max={999}
              step={1}
              defaultValue={v.sortOrder}
              error={errors.sortOrder}
              hint="Slides are shown from the lowest number."
            />
            <label className="flex items-center gap-gutter-sm cursor-pointer md:pt-9">
              <input
                type="checkbox"
                name="isActive"
                defaultChecked={v.isActive}
                className="w-5 h-5 accent-primary"
              />
              <span className="font-label text-label-lg">
                Show on the home page
              </span>
            </label>
          </div>
        </Card>

        <Card className="p-gutter-lg flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <ImageUploader
              name="image"
              folder="banners"
              label="Slide Image"
              defaultValue={initial.image}
              error={errors.image}
            />
            <p className="font-body text-body-sm text-on-surface-variant">
              Wide image, about 1920 × 800 pixels.
            </p>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <ImageUploader
              name="mobileImage"
              folder="banners"
              label="Phone Image (optional)"
              defaultValue={initial.mobileImage}
              error={errors.mobileImage}
            />
            <p className="font-body text-body-sm text-on-surface-variant">
              Taller image for phones, about 800 × 1000 pixels. The slide image
              is used when this is empty.
            </p>
          </div>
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
          href="/admin/banners"
          className="font-label text-label-lg text-on-surface-variant hover:text-secondary"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
