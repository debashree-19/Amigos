"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import FormAlert from "@/components/shop/FormAlert";
import FormNotice from "@/components/shop/FormNotice";
import SubmitButton from "@/components/ui/SubmitButton";
import TextField from "@/components/ui/TextField";
import { loginAction } from "../auth-actions";

export default function LoginForm() {
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") ?? "";
  const [state, formAction] = useActionState(loginAction, {});

  return (
    <form
      action={formAction}
      className="flex flex-col gap-gutter-md"
      noValidate
    >
      <FormAlert message={state.error} />
      {!state.error && params.get("reset") === "1" && (
        <FormNotice message="Your password has been changed. Log in with your new password." />
      )}
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state.values?.email}
        error={state.fields?.email}
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        error={state.fields?.password}
      />
      <Link
        href="/forgot-password"
        className="-mt-gutter-xs self-end font-label text-label-lg text-secondary hover:text-primary"
      >
        Forgot password?
      </Link>
      <SubmitButton pendingText="Logging in...">Login</SubmitButton>
      <p className="font-body text-body-md text-on-surface-variant text-center">
        New here?{" "}
        <Link
          href={
            callbackUrl
              ? `/register?callbackUrl=${encodeURIComponent(callbackUrl)}`
              : "/register"
          }
          className="text-secondary hover:text-primary font-label text-label-lg"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
}
