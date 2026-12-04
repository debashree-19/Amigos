// <input type="datetime-local"> values are read and shown in Indian time (IST,
// UTC+05:30, no daylight saving), whatever the server's own time zone is.

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

// "2026-12-25T09:30" (IST) -> Date. Blank -> null. Anything else -> Invalid Date.
export function fromIstInput(value) {
  const text = String(value ?? "").trim();
  if (!text) return null;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(text))
    return new Date(Number.NaN);
  return new Date(`${text}:00+05:30`);
}

// Date -> "2026-12-25T09:30" in IST, for the input's value. null -> "".
export function toIstInput(date) {
  if (!date) return "";
  return new Date(new Date(date).getTime() + IST_OFFSET_MS)
    .toISOString()
    .slice(0, 16);
}
