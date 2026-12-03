"use client";

import { useActionState } from "react";

// A one-click Server Action button for table rows (toggle, delete…).
// `action` is a bound Server Action returning { error } or nothing.
export default function RowAction({
  action,
  confirm,
  label,
  className = "",
  children,
}) {
  const [state, formAction, pending] = useActionState(
    async (_prev) => (await action()) ?? null,
    null,
  );

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (confirm && !window.confirm(confirm)) e.preventDefault();
      }}
      className="inline-flex flex-col items-start"
    >
      <button
        type="submit"
        aria-label={label}
        title={label}
        disabled={pending}
        className={`disabled:opacity-50 disabled:cursor-wait ${className}`}
      >
        {children}
      </button>
      {state?.error && (
        <span
          role="alert"
          className="mt-1 max-w-56 font-body text-body-sm text-error"
        >
          {state.error}
        </span>
      )}
    </form>
  );
}
