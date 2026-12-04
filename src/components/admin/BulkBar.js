"use client";

import { useActionState } from "react";

// Bulk actions for ticked table rows. The row checkboxes sit in the table with
// form={formId}, so they belong to this form without nesting forms.
export default function BulkBar({ formId, actions }) {
  const [state, formAction, pending] = useActionState((prev, formData) => {
    const intent = formData.get("intent");
    return actions.find((a) => a.intent === intent).action(prev, formData);
  }, null);

  return (
    <form
      id={formId}
      action={formAction}
      className="flex flex-wrap items-center gap-gutter-sm"
    >
      <span className="font-label text-label-lg text-on-surface-variant">
        With ticked:
      </span>
      {actions.map((a) => (
        <button
          key={a.intent}
          type="submit"
          name="intent"
          value={a.intent}
          disabled={pending}
          className="px-gutter-md py-gutter-xs rounded border border-outline-variant font-label text-label-lg hover:border-secondary hover:text-secondary disabled:opacity-50"
        >
          {a.label}
        </button>
      ))}
      {state?.error && (
        <span role="alert" className="font-body text-body-sm text-error">
          {state.error}
        </span>
      )}
      {state?.message && (
        <output className="font-body text-body-sm text-primary">
          {state.message}
        </output>
      )}
    </form>
  );
}

// Header checkbox that ticks every row checkbox of the form.
export function SelectAll({ formId, label = "Select all" }) {
  return (
    <input
      type="checkbox"
      aria-label={label}
      className="w-4 h-4 accent-primary"
      onChange={(e) => {
        for (const box of document.querySelectorAll(
          `input[type=checkbox][name=ids][form="${formId}"]`,
        )) {
          box.checked = e.target.checked;
        }
      }}
    />
  );
}
