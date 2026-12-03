"use server";

import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { AuthError } from "next-auth";
import { signIn, signOut } from "@/auth";
import { connectDB } from "@/lib/db";
import { clientIp, hitRateLimit } from "@/lib/rate-limit";
import {
  fieldErrors,
  loginSchema,
  registerSchema,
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
    await User.create({
      name,
      email,
      phone: phone || undefined,
      passwordHash: await bcrypt.hash(password, 12),
      role: "user",
    });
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
