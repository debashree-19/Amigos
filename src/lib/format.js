// Display helpers. Money is stored as whole paise.

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});
const inrPaise = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
});

// ₹12,500 for whole rupees, ₹11,999.50 otherwise.
export function formatInr(paise) {
  if (paise == null) return "—";
  return (paise % 100 ? inrPaise : inr).format(paise / 100);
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
