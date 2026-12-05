"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import { clientIp, hitRateLimit } from "@/lib/rate-limit";
import { fieldErrors } from "@/lib/validators/auth";
import Enquiry from "@/models/Enquiry";

const EnquirySchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80, "Name is too long"),
  company: z.string().trim().max(120, "Company name is too long"),
  email: z.email("Enter a valid email address").trim().toLowerCase(),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s-]{7,20}$/, "Enter a valid phone number"),
  subject: z.string().trim().max(150, "Subject is too long"),
  message: z
    .string()
    .trim()
    .min(10, "Tell us a little more (at least 10 characters)")
    .max(3000, "Message is too long (3000 characters at most)"),
});

export async function sendEnquiry(_prev, formData) {
  const values = Object.fromEntries(
    Object.keys(EnquirySchema.shape).map((k) => [
      k,
      String(formData.get(k) ?? ""),
    ]),
  );
  // A hidden field people never see; bots that fill it are quietly ignored.
  if (formData.get("website")) return { ok: true };

  const parsed = EnquirySchema.safeParse(values);
  if (!parsed.success) return { fields: fieldErrors(parsed.error) };

  const ip = clientIp(await headers());
  if (!hitRateLimit(`enquiry:${ip}`, { limit: 5, windowMs: 3_600_000 }).allowed)
    return {
      error:
        "You've sent several enquiries in the last hour. Please call or email us instead.",
    };

  const user = await getCurrentUser();
  await connectDB();
  await Enquiry.create({
    ...parsed.data,
    company: parsed.data.company || undefined,
    subject: parsed.data.subject || undefined,
    user: user?.id,
  });
  return { ok: true };
}
