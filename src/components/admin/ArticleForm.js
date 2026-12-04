"use client";

import Link from "next/link";
import FormAlert from "@/components/shop/FormAlert";
import SubmitButton from "@/components/ui/SubmitButton";
import TextField from "@/components/ui/TextField";
import ImageUploader from "./ImageUploader";
import RichTextEditor from "./RichTextEditor";
import { Card } from "./ui";
import { useFormAction } from "./useFormAction";

const inputClass =
  "w-full rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md text-on-surface outline-none focus:border-secondary";

// Add / edit a Learning Center article or a blog. `action` is saveArticle
// bound to its section and id.
export default function ArticleForm({
  action,
  initial,
  noun,
  cancelHref,
  submitLabel,
}) {
  const [state, onSubmit, pending] = useFormAction(action);
  const v = state?.values ?? initial;
  const errors = state?.errors ?? {};

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-gutter-lg">
      <FormAlert message={state?.message} />
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-gutter-lg">
        <Card className="xl:col-span-2 p-gutter-lg flex flex-col gap-gutter-md">
          <TextField
            label="Title"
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
            hint="Used in the web address. Leave empty to create it from the title."
            maxLength={120}
          />
          <div className="flex flex-col gap-gutter-xs">
            <label
              htmlFor="field-excerpt"
              className="font-label text-label-lg text-on-surface"
            >
              Excerpt
            </label>
            <textarea
              id="field-excerpt"
              name="excerpt"
              rows={2}
              maxLength={300}
              defaultValue={v.excerpt}
              className={inputClass}
            />
            <p className="font-body text-body-sm text-on-surface-variant">
              Optional. A sentence or two shown in the list of{" "}
              {noun.toLowerCase()}s.
            </p>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-on-surface">
              Content
            </span>
            <RichTextEditor
              name="content"
              defaultValue={initial.content}
              folder="articles"
              invalid={Boolean(errors.content)}
            />
            {errors.content && (
              <p className="font-body text-body-sm text-error">
                {errors.content}
              </p>
            )}
          </div>
        </Card>

        <div className="flex flex-col gap-gutter-lg self-start">
          <Card className="p-gutter-lg flex flex-col gap-gutter-sm">
            <span className="font-label text-label-lg text-on-surface">
              Status
            </span>
            {[
              ["draft", "Draft", "Saved, but not shown on the website."],
              ["published", "Published", "Shown on the website."],
            ].map(([value, label, hint]) => (
              <label
                key={value}
                className="flex items-start gap-gutter-sm cursor-pointer"
              >
                <input
                  type="radio"
                  name="status"
                  value={value}
                  defaultChecked={v.status === value}
                  className="mt-1 w-4 h-4 accent-primary"
                />
                <span>
                  <span className="block font-label text-label-lg">
                    {label}
                  </span>
                  <span className="block font-body text-body-sm text-on-surface-variant">
                    {hint}
                  </span>
                </span>
              </label>
            ))}
          </Card>
          <Card className="p-gutter-lg">
            <ImageUploader
              name="cover"
              folder="articles"
              label="Cover Image"
              defaultValue={initial.cover}
              error={errors.cover}
            />
          </Card>
        </div>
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
          href={cancelHref}
          className="font-label text-label-lg text-on-surface-variant hover:text-secondary"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
