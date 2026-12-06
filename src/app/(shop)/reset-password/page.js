import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import AuthCard from "@/components/shop/AuthCard";
import { findToken } from "@/lib/auth-tokens";
import ResetPasswordForm from "./ResetPasswordForm";

export const metadata = { title: "Reset Password", robots: { index: false } };

export default function ResetPasswordPage({ searchParams }) {
  return (
    <AuthCard title="Choose a New Password">
      <Suspense>
        <Reset searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}

// Opening the link only checks it; the token is used up when the form is sent,
// so a mail scanner opening the link can't spend it.
async function Reset({ searchParams }) {
  const { token } = await searchParams;
  await connection();
  const ok =
    typeof token === "string" && (await findToken(token, "reset-password"));
  if (!ok) {
    return (
      <div className="flex flex-col gap-gutter-md">
        <p className="font-body text-body-md text-on-surface-variant">
          This reset link has expired or has already been used. Links work for 1
          hour, and only the latest one you asked for works.
        </p>
        <Link
          href="/forgot-password"
          className="inline-flex justify-center px-gutter-lg py-gutter-sm rounded bg-secondary text-on-secondary font-label text-label-lg hover:opacity-90"
        >
          Send a New Link
        </Link>
      </div>
    );
  }
  return <ResetPasswordForm token={token} />;
}
