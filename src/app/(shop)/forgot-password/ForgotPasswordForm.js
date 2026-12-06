"use client";

import Link from "next/link";
import { useActionState } from "react";
import FormAlert from "@/components/shop/FormAlert";
import FormNotice from "@/components/shop/FormNotice";
import SubmitButton from "@/components/ui/SubmitButton";
import TextField from "@/components/ui/TextField";
import { forgotPasswordAction } from "../auth-actions";

export default function ForgotPasswordForm() {
  const [state, formAction] = useActionState(forgotPasswordAction, {});

  return (
    <form
      action={formAction}
      className="flex flex-col gap-gutter-md"
      noValidate
    >
      <FormAlert message={state.error} />
      <FormNotice
        message={
          state.sent &&
          `If ${state.values.email} has an account, we've sent a reset link to it. It works for 1 hour. Check your spam folder if you don't see it.`
        }
      />
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state.values?.email}
        error={state.fields?.email}
      />
      <SubmitButton pendingText="Sending...">
        {state.sent ? "Send Again" : "Send Reset Link"}
      </SubmitButton>
      <p className="font-body text-body-md text-on-surface-variant text-center">
        Remembered it?{" "}
        <Link
          href="/login"
          className="text-secondary hover:text-primary font-label text-label-lg"
        >
          Back to login
        </Link>
      </p>
    </form>
  );
}
