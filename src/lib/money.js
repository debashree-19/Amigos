// Money is stored as whole paise; the admin types and reads rupees.

// "12,500.50", "₹12500" or 12500.5 -> 1250050. Blank -> null. Anything else -> NaN.
export function parseRupees(value) {
  if (value == null) return null;
  const text = String(value).replace(/[₹,\s]/g, "");
  if (text === "") return null;
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return Number.NaN;
  return Math.round(Number(text) * 100);
}

// 1250050 -> "12500.5", for form inputs. null -> "".
export function paiseToRupees(paise) {
  return paise == null ? "" : String(paise / 100);
}
