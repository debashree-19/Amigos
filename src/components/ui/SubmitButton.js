"use client";

import { useFormStatus } from "react-dom";

// Primary (orange) submit button that disables itself while its form is submitting.
export default function SubmitButton({
  children,
  pendingText,
  className = "",
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`inline-flex items-center justify-center px-gutter-lg py-gutter-sm rounded bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90 transition-opacity disabled:opacity-60 disabled:cursor-wait ${className}`}
    >
      {pending ? (pendingText ?? children) : children}
    </button>
  );
}
