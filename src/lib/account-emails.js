import { createToken } from "@/lib/auth-tokens";
import { actionEmail, sendEmail, siteLink } from "@/lib/email";

// The emails behind "verify your email" and "forgot password". Each makes a
// fresh single-use link; earlier links of the same kind stop working.

export async function sendVerificationEmail(user) {
  const token = await createToken(user.id, "verify-email");
  const url = siteLink(`/verify-email?token=${token}`);
  return sendEmail({
    to: user.email,
    subject: "Verify your email address",
    ...actionEmail({
      name: user.name,
      intro:
        "Thanks for creating your Amigos account. Please confirm this is your email address, so we can send your order confirmations and GST invoices here.",
      button: "Verify Email",
      url,
      outro:
        "This link works for 2 days. If you didn't create an account, you can ignore this email.",
    }),
  });
}

export async function sendPasswordResetEmail(user) {
  const token = await createToken(user.id, "reset-password");
  const url = siteLink(`/reset-password?token=${token}`);
  return sendEmail({
    to: user.email,
    subject: "Reset your password",
    ...actionEmail({
      name: user.name,
      intro:
        "We received a request to reset the password for your Amigos account. Click the button below to choose a new one.",
      button: "Reset Password",
      url,
      outro:
        "This link works for 1 hour and only once. If you didn't ask for this, ignore this email: your password stays the same.",
    }),
  });
}
