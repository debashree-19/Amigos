import { z } from "zod";

const email = z.email("Enter a valid email address").trim().toLowerCase();

// bcrypt only uses the first 72 bytes of a password.
const password = z
  .string()
  .min(8, "Use at least 8 characters")
  .max(72, "Use at most 72 characters");
const passwordsMatch = [
  (d) => d.password === d.confirmPassword,
  { path: ["confirmPassword"], message: "Passwords do not match" },
];

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password"),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Enter your name")
      .max(80, "Name is too long"),
    email,
    phone: z
      .string()
      .trim()
      .regex(
        /^(\+91[\s-]?)?[6-9]\d{9}$/,
        "Enter a valid 10-digit Indian mobile number",
      )
      .optional()
      .or(z.literal("")),
    password,
    confirmPassword: z.string(),
  })
  .refine(...passwordsMatch);

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z
  .object({ password, confirmPassword: z.string() })
  .refine(...passwordsMatch);

// Field errors as { field: "first message" } for showing under inputs.
export function fieldErrors(zodError) {
  const out = {};
  for (const issue of zodError.issues) {
    const key = issue.path[0];
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}

// Only allow redirects to paths on this site, never to another domain.
export function safeRedirectPath(value, fallback = "/account") {
  if (typeof value !== "string") return fallback;
  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.startsWith("/\\")
  ) {
    return fallback;
  }
  return value;
}
