"use client";

import { useActionState } from "react";
import { resendVerificationAction } from "@/app/(shop)/auth-actions";
import Icon from "@/components/ui/Icon";

// Shown to customers who haven't clicked their verification link yet, on the
// account page and in place of the checkout form.
export default function VerifyEmailNotice({ email, reason }) {
  const [state, resend, pending] = useActionState(resendVerificationAction, {});

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-gutter-md rounded-md border border-secondary/40 bg-tertiary-container p-gutter-lg">
      <span className="w-12 h-12 shrink-0 rounded-full bg-surface text-secondary flex items-center justify-center">
        <Icon name="mark_email_unread" size={26} />
      </span>
      <div className="flex-1 flex flex-col gap-gutter-xs">
        <p className="font-title text-title-md text-on-tertiary-container">
          Please verify your email
        </p>
        <p className="font-body text-body-md text-on-surface-variant">
          {reason} We sent a link to{" "}
          <span className="text-on-surface">{email}</span>. Check your spam
          folder if you can't find it.
        </p>
        {state.sent && (
          <output className="font-body text-body-sm text-primary">
            A new link is on its way to {email}.
          </output>
        )}
        {state.error && (
          <p role="alert" className="font-body text-body-sm text-error">
            {state.error}
          </p>
        )}
      </div>
      <form action={resend}>
        <button
          type="submit"
          disabled={pending}
          className="w-full sm:w-auto px-gutter-lg py-gutter-sm rounded bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90 disabled:opacity-60 whitespace-nowrap"
        >
          {pending ? "Sending..." : "Resend Link"}
        </button>
      </form>
    </div>
  );
}
