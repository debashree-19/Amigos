"use server";

import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import {
  sendPasswordResetEmail,
  sendVerificationEmail,
} from "@/lib/account-emails";
import { requireUser } from "@/lib/auth-guards";
import { consumeToken } from "@/lib/auth-tokens";
import { connectDB } from "@/lib/db";
import { clientIp, hitRateLimit } from "@/lib/rate-limit";
import {
  fieldErrors,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  safeRedirectPath,
} from "@/lib/validators/auth";
import User from "@/models/User";

const LOGIN_MESSAGES = {
  invalid: "Incorrect email or password.",
  blocked: "This account has been blocked. Please contact us.",
  rate_limited: "Too many attempts. Please wait 15 minutes and try again.",
};

// signIn() redirects on success by throwing a special error, so only AuthErrors
// are caught here; anything else (including the redirect) is re-thrown.
async function signInWithCredentials(email, password, redirectTo) {
  try {
    await signIn("credentials", { email, password, redirectTo });
  } catch (err) {
    if (err instanceof AuthError) {
      if (err.type === "CredentialsSignin") {
        return { error: LOGIN_MESSAGES[err.code] ?? LOGIN_MESSAGES.invalid };
      }
      console.error("Sign-in failed:", err);
      return { error: "Something went wrong. Please try again in a moment." };
    }
    throw err;
  }
}

export async function loginAction(_prev, formData) {
  const values = {
    email: formData.get("email") ?? "",
    password: formData.get("password") ?? "",
  };
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) {
    return {
      fields: fieldErrors(parsed.error),
      values: { email: values.email },
    };
  }
  const callbackUrl = formData.get("callbackUrl");
  // With no page to return to, admins land on the dashboard and customers on their account.
  let home = "/account";
  if (!callbackUrl) {
    await connectDB();
    const user = await User.findOne({ email: parsed.data.email })
      .select("role")
      .lean();
    if (user?.role === "admin") home = "/admin";
  }
  const redirectTo = safeRedirectPath(callbackUrl, home);
  const result = await signInWithCredentials(
    parsed.data.email,
    parsed.data.password,
    redirectTo,
  );
  return { ...result, values: { email: values.email } };
}

const REGISTER_LIMIT = { limit: 5, windowMs: 60 * 60 * 1000 }; // 5 sign-ups per hour per IP

export async function registerAction(_prev, formData) {
  const values = Object.fromEntries(
    ["name", "email", "phone", "password", "confirmPassword"].map((k) => [
      k,
      formData.get(k) ?? "",
    ]),
  );
  const keep = { name: values.name, email: values.email, phone: values.phone };
  const parsed = registerSchema.safeParse(values);
  if (!parsed.success)
    return { fields: fieldErrors(parsed.error), values: keep };

  const ip = clientIp(await headers());
  if (!hitRateLimit(`register:${ip}`, REGISTER_LIMIT).allowed) {
    return {
      error: "Too many sign-ups from this network. Try again later.",
      values: keep,
    };
  }

  const { name, email, phone, password } = parsed.data;
  await connectDB();
  if (await User.exists({ email })) {
    return {
      fields: {
        email: "An account with this email already exists. Try logging in.",
      },
      values: keep,
    };
  }
  try {
    const user = await User.create({
      name,
      email,
      phone: phone || undefined,
      passwordHash: await bcrypt.hash(password, 12),
      role: "user",
    });
    // Sent after the response, so signing up isn't slowed by the email.
    after(() => sendVerificationEmail({ id: String(user._id), name, email }));
  } catch (err) {
    if (err?.code === 11000) {
      return {
        fields: { email: "An account with this email already exists." },
        values: keep,
      };
    }
    throw err;
  }

  const redirectTo = safeRedirectPath(formData.get("callbackUrl"));
  const result = await signInWithCredentials(email, password, redirectTo);
  return { ...result, values: keep };
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}

const HOUR = 60 * 60 * 1000;
const FORGOT_IP_LIMIT = { limit: 10, windowMs: HOUR };
const FORGOT_EMAIL_LIMIT = { limit: 3, windowMs: HOUR };

// "Forgot password": emails a reset link. The answer is the same whether or
// not an account exists, and the email is sent after the response, so neither
// the message nor the timing reveals which emails have accounts.
export async function forgotPasswordAction(_prev, formData) {
  const values = { email: String(formData.get("email") ?? "") };
  const parsed = forgotPasswordSchema.safeParse(values);
  if (!parsed.success) return { fields: fieldErrors(parsed.error), values };
  const { email } = parsed.data;

  const ip = clientIp(await headers());
  if (!hitRateLimit(`forgot:${ip}`, FORGOT_IP_LIMIT).allowed) {
    return {
      error: "Too many requests from this network. Try again in an hour.",
      values,
    };
  }
  const sent = { sent: true, values: { email } };
  if (!hitRateLimit(`forgot:${email}`, FORGOT_EMAIL_LIMIT).allowed) return sent;

  await connectDB();
  const user = await User.findOne({ email })
    .select("name email isBlocked")
    .lean();
  if (user && !user.isBlocked) {
    after(() =>
      sendPasswordResetEmail({
        id: String(user._id),
        name: user.name,
        email: user.email,
      }),
    );
  }
  return sent;
}

// Sets a new password from a reset link (bound with the link's token). Ends
// every existing login for the account, and counts as verifying the email,
// since the link was opened from that inbox.
export async function resetPasswordAction(token, _prev, formData) {
  const parsed = resetPasswordSchema.safeParse({
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  });
  if (!parsed.success) return { fields: fieldErrors(parsed.error) };

  const userId = await consumeToken(token, "reset-password");
  if (!userId) {
    return {
      error:
        "This reset link has expired or has already been used. Please ask for a new one.",
    };
  }
  const now = new Date();
  await User.updateOne(
    { _id: userId },
    [
      {
        $set: {
          // $literal: a bcrypt hash starts with "$", which a pipeline would
          // otherwise read as a field name.
          passwordHash: {
            $literal: await bcrypt.hash(parsed.data.password, 12),
          },
          passwordChangedAt: now,
          emailVerified: { $ifNull: ["$emailVerified", now] },
        },
      },
    ],
    { updatePipeline: true },
  );
  redirect("/login?reset=1");
}

const VERIFY_RESEND_LIMIT = { limit: 3, windowMs: HOUR };

// "Resend link" on the account and checkout pages.
export async function resendVerificationAction() {
  const user = await requireUser();
  if (user.emailVerified) return { sent: true };
  if (!hitRateLimit(`verify:${user.id}`, VERIFY_RESEND_LIMIT).allowed) {
    return {
      error:
        "We've sent a few links already. Please check your inbox and spam folder, or try again in an hour.",
    };
  }
  const ok = await sendVerificationEmail(user);
  return ok
    ? { sent: true }
    : { error: "We couldn't send the email just now. Please try again later." };
}
