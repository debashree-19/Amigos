import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import AuthCard from "@/components/shop/AuthCard";
import Icon from "@/components/ui/Icon";
import { consumeToken } from "@/lib/auth-tokens";
import User from "@/models/User";

export const metadata = { title: "Verify Email", robots: { index: false } };

const button =
  "inline-flex justify-center px-gutter-lg py-gutter-sm rounded font-label text-label-lg";

export default function VerifyEmailPage({ searchParams }) {
  return (
    <AuthCard title="Verify Email">
      <Suspense>
        <Verify searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}

// The link from the sign-up email: marks the email verified and uses the token up.
async function Verify({ searchParams }) {
  const { token } = await searchParams;
  // Request time only: a prerender must never use the token up.
  await connection();
  const userId =
    typeof token === "string"
      ? await consumeToken(token, "verify-email")
      : null;

  if (!userId) {
    return (
      <div className="flex flex-col gap-gutter-md">
        <p className="font-body text-body-md text-on-surface-variant">
          This verification link has expired or has already been used. Links
          work for 2 days, and only the latest one we sent works. If you've
          already verified, you're all set.
        </p>
        <p className="font-body text-body-md text-on-surface-variant">
          Log in and open My Account to get a new link.
        </p>
        <Link
          href="/account"
          className={`${button} bg-secondary text-on-secondary hover:opacity-90`}
        >
          Go to My Account
        </Link>
      </div>
    );
  }

  const now = new Date();
  await User.updateOne(
    { _id: userId },
    [{ $set: { emailVerified: { $ifNull: ["$emailVerified", now] } } }],
    { updatePipeline: true },
  );
  return (
    <div className="flex flex-col items-center text-center gap-gutter-md">
      <span className="w-16 h-16 rounded-full bg-primary-container text-primary flex items-center justify-center">
        <Icon name="mark_email_read" size={34} />
      </span>
      <p className="font-title text-title-lg text-on-surface">
        Your email is verified.
      </p>
      <p className="font-body text-body-md text-on-surface-variant">
        You can now place orders. Order confirmations and GST invoices will be
        sent to this address.
      </p>
      <div className="w-full flex flex-col sm:flex-row gap-gutter-sm">
        <Link
          href="/cart"
          className={`${button} flex-1 bg-secondary text-on-secondary hover:opacity-90`}
        >
          Go to Cart
        </Link>
        <Link
          href="/products"
          className={`${button} flex-1 border border-outline-variant text-primary hover:border-secondary`}
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
