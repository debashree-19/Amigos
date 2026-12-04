import { formatInr } from "@/lib/format";

// Where a coupon stands right now, for the admin list.
export function couponStatus(c, now = new Date()) {
  if (!c.isEnabled)
    return { key: "disabled", label: "Disabled", tone: "neutral" };
  if (c.expiresAt && c.expiresAt <= now)
    return { key: "expired", label: "Expired", tone: "danger" };
  if (c.usageLimit != null && c.usedCount >= c.usageLimit)
    return { key: "used-up", label: "Used up", tone: "warning" };
  if (c.startsAt && c.startsAt > now)
    return { key: "scheduled", label: "Scheduled", tone: "warning" };
  return { key: "active", label: "Active", tone: "success" };
}

// "10% off, up to ₹2,000" or "₹500 off".
export function describeDiscount(c) {
  if (c.type === "fixed") return `${formatInr(c.value)} off`;
  return `${c.value}% off${c.maxDiscount ? `, up to ${formatInr(c.maxDiscount)}` : ""}`;
}
