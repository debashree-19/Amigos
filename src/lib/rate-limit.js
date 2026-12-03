// Simple fixed-window limiter kept in memory. Fine for a single Node server
// (e.g. Hostinger). On serverless or several instances each instance counts
// separately; move this to MongoDB or Redis if the site is deployed that way.
const buckets = globalThis._rateLimitBuckets ?? new Map();
globalThis._rateLimitBuckets = buckets;

/**
 * Record one attempt for `key`. Returns { allowed, retryAfterSec }.
 * Attempts beyond `limit` inside `windowMs` are refused until the window ends.
 */
export function hitRateLimit(key, { limit, windowMs }) {
  const now = Date.now();
  let b = buckets.get(key);
  if (!b || b.resetAt <= now) {
    b = { count: 0, resetAt: now + windowMs };
    buckets.set(key, b);
  }
  b.count++;
  if (buckets.size > 10_000) {
    for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
  }
  return {
    allowed: b.count <= limit,
    retryAfterSec: Math.ceil((b.resetAt - now) / 1000),
  };
}

export function resetRateLimit(key) {
  buckets.delete(key);
}

export function clientIp(headers) {
  return (
    headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    headers.get("x-real-ip") ||
    "unknown"
  );
}
