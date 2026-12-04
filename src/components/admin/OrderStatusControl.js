"use client";

import { startTransition, useActionState } from "react";
import SubmitButton from "@/components/ui/SubmitButton";
import { NEXT_STATUSES, STATUS_INFO } from "@/lib/order-status";
import { Badge } from "./ui";

const CONFIRM = {
  cancelled:
    "Cancel this order? If it was paid, its items go back in stock. Refund the payment in Razorpay yourself.",
  refunded:
    "Mark this order as refunded? Only do this once the refund is done in Razorpay.",
};

// The order's status. With `withNote` (order page) it is a small form with a
// note, e.g. a tracking number; otherwise (list) a dropdown that saves at once.
export default function OrderStatusControl({
  action,
  status,
  orderNumber,
  withNote = false,
}) {
  const [state, dispatch, pending] = useActionState(action, null);
  const next = NEXT_STATUSES[status] ?? [];
  const info = STATUS_INFO[status];

  if (next.length === 0) return <Badge tone={info.tone}>{info.label}</Badge>;

  const submit = (formData) => {
    const to = String(formData.get("status"));
    if (CONFIRM[to] && !window.confirm(CONFIRM[to])) return false;
    startTransition(() => dispatch(formData));
    return true;
  };

  const error = state?.error && (
    <span role="alert" className="font-body text-body-sm text-error">
      {state.error}
    </span>
  );

  if (!withNote) {
    return (
      <div className="flex flex-col items-start gap-1">
        <select
          key={status}
          name="status"
          defaultValue=""
          disabled={pending}
          aria-label={`Status of order ${orderNumber}`}
          onChange={(e) => {
            const fd = new FormData();
            fd.set("status", e.target.value);
            if (!submit(fd)) e.target.value = "";
          }}
          className="rounded border border-outline-variant bg-surface px-gutter-sm py-1.5 font-label text-label-lg outline-none focus:border-secondary disabled:opacity-50"
        >
          <option value="" disabled>
            {info.label}
          </option>
          {next.map((s) => (
            <option key={s} value={s}>
              → {STATUS_INFO[s].label}
            </option>
          ))}
        </select>
        {error}
      </div>
    );
  }

  return (
    <form
      key={status}
      onSubmit={(e) => {
        e.preventDefault();
        // On success the new status remounts the form empty; on error it keeps the note.
        submit(new FormData(e.currentTarget));
      }}
      className="flex flex-col gap-gutter-sm"
    >
      <select
        name="status"
        required
        defaultValue=""
        aria-label="New status"
        className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md outline-none focus:border-secondary"
      >
        <option value="" disabled>
          Change status to…
        </option>
        {next.map((s) => (
          <option key={s} value={s}>
            {STATUS_INFO[s].label}
          </option>
        ))}
      </select>
      <textarea
        name="note"
        rows={2}
        maxLength={500}
        placeholder="Note (optional), e.g. courier and tracking number"
        aria-label="Note"
        className="rounded border border-outline-variant bg-surface px-gutter-md py-gutter-sm font-body text-body-md outline-none focus:border-secondary"
      />
      <SubmitButton pending={pending} pendingText="Saving…">
        Update status
      </SubmitButton>
      {error}
    </form>
  );
}
