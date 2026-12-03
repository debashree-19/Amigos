// Display helpers. Money is stored as whole paise.

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});

export function formatInr(paise) {
  if (paise == null) return "—";
  return inr.format(paise / 100);
}

const date = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kolkata",
});

export function formatDate(value) {
  return value ? date.format(new Date(value)) : "—";
}
