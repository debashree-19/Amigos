"use client";

import Link from "next/link";
import FormAlert from "@/components/shop/FormAlert";
import SubmitButton from "@/components/ui/SubmitButton";
import TextField from "@/components/ui/TextField";
import RichTextEditor from "./RichTextEditor";
import { Card } from "./ui";
import { useFormAction } from "./useFormAction";

// Edit About, Contact or Chamber. `action` is savePage bound to the slug.
export default function PageForm({ action, initial, hint }) {
  const [state, onSubmit, pending] = useFormAction(action);
  const v = state?.values ?? initial;
  const errors = state?.errors ?? {};

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-gutter-lg">
      <FormAlert message={state?.message} />
      <Card className="p-gutter-lg flex flex-col gap-gutter-md">
        <TextField
          label="Title"
          name="title"
          defaultValue={v.title}
          error={errors.title}
          required
          maxLength={120}
        />
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-lg text-on-surface">
            Content
          </span>
          <RichTextEditor
            name="content"
            defaultValue={initial.content}
            folder="pages"
            invalid={Boolean(errors.content)}
          />
          {errors.content ? (
            <p className="font-body text-body-sm text-error">
              {errors.content}
            </p>
          ) : (
            hint && (
              <p className="font-body text-body-sm text-on-surface-variant">
                {hint}
              </p>
            )
          )}
        </div>
      </Card>
      <div className="flex items-center gap-gutter-md">
        <SubmitButton
          pending={pending}
          pendingText="Saving…"
          className="uppercase tracking-wide"
        >
          Save Page
        </SubmitButton>
        <Link
          href="/admin/pages"
          className="font-label text-label-lg text-on-surface-variant hover:text-secondary"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
