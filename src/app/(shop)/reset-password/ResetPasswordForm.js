"use client";

import Link from "next/link";
import { useActionState } from "react";
import FormAlert from "@/components/shop/FormAlert";
import SubmitButton from "@/components/ui/SubmitButton";
import TextField from "@/components/ui/TextField";
import { resetPasswordAction } from "../auth-actions";

export default function ResetPasswordForm({ token }) {
  const [state, formAction] = useActionState(
    resetPasswordAction.bind(null, token),
    {},
  );

  return (
    <form
      action={formAction}
      className="flex flex-col gap-gutter-md"
      noValidate
    >
      <FormAlert message={state.error} />
      {state.error && (
        <Link
          href="/forgot-password"
          className="font-label text-label-lg text-secondary hover:text-primary"
        >
          Send a new link
        </Link>
      )}
      <TextField
        label="New Password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        hint="At least 8 characters."
        error={state.fields?.password}
      />
      <TextField
        label="Confirm New Password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        required
        error={state.fields?.confirmPassword}
      />
      <p className="font-body text-body-sm text-on-surface-variant">
        Saving signs you out on every device. You'll then log in with the new
        password.
      </p>
      <SubmitButton pendingText="Saving...">Save New Password</SubmitButton>
    </form>
  );
}
