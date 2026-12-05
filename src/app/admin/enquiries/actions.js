"use server";

import { refresh } from "next/cache";
import { requireAdmin } from "@/lib/auth-guards";
import { connectDB } from "@/lib/db";
import { objectId } from "@/lib/validators/admin";
import Enquiry from "@/models/Enquiry";

export async function toggleEnquiryHandled(id) {
  await requireAdmin("/admin/enquiries");
  if (!objectId.safeParse(id).success) return { error: "Unknown enquiry" };
  await connectDB();
  const e = await Enquiry.findById(id).select("isHandled");
  if (!e) return { error: "This enquiry no longer exists" };
  e.isHandled = !e.isHandled;
  await e.save();
  refresh();
}

export async function deleteEnquiry(id) {
  await requireAdmin("/admin/enquiries");
  if (!objectId.safeParse(id).success) return { error: "Unknown enquiry" };
  await connectDB();
  await Enquiry.deleteOne({ _id: id });
  refresh();
}
