"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import FormAlert from "@/components/shop/FormAlert";
import SubmitButton from "@/components/ui/SubmitButton";
import TextField from "@/components/ui/TextField";
import { registerAction } from "../auth-actions";

export default function RegisterForm() {
  const callbackUrl = useSearchParams().get("callbackUrl") ?? "";
  const [state, formAction] = useActionState(registerAction, {});
  const v = state.values ?? {};
  const f = state.fields ?? {};

  return (
    <form
      action={formAction}
      className="flex flex-col gap-gutter-md"
      noValidate
    >
      <FormAlert message={state.error} />
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      <TextField
        label="Full name"
        name="name"
        autoComplete="name"
        required
        defaultValue={v.name}
        error={f.name}
      />
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={v.email}
        error={f.email}
      />
      <TextField
        label="Mobile number (optional)"
        name="phone"
        type="tel"
        autoComplete="tel"
        defaultValue={v.phone}
        error={f.phone}
        hint="Used for delivery updates."
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        error={f.password}
        hint="At least 8 characters."
      />
      <TextField
        label="Confirm password"
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        required
        error={f.confirmPassword}
      />
      <SubmitButton pendingText="Creating account...">
        Create account
      </SubmitButton>
      <p className="font-body text-body-md text-on-surface-variant text-center">
        Already have an account?{" "}
        <Link
          href={
            callbackUrl
              ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
              : "/login"
          }
          className="text-secondary hover:text-primary font-label text-label-lg"
        >
          Login
        </Link>
      </p>
    </form>
  );
}
