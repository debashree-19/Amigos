import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth-guards";
import { MAX_CART_LINES, priceCart } from "@/lib/cart";
import { INDIAN_STATES } from "@/lib/india";
import { clientIp, hitRateLimit, resetRateLimit } from "@/lib/rate-limit";

const Body = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().max(40),
        sku: z.string().max(80),
        qty: z.number().int().min(1).max(999),
      }),
    )
    .max(MAX_CART_LINES),
  coupon: z.string().max(40).optional().default(""),
  state: z.enum(INDIAN_STATES).optional(),
});

// Prices the browser's cart: live prices, stock and coupon check.
export async function POST(request) {
  const ip = clientIp(request.headers);
  if (!hitRateLimit(`cart:${ip}`, { limit: 120, windowMs: 60_000 }).allowed)
    return NextResponse.json({ error: "Too many requests" }, { status: 429 });

  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success)
    return NextResponse.json({ error: "Bad cart" }, { status: 400 });
  const { items, coupon, state } = parsed.data;

  // Each different code tried counts once, so codes can't be found by guessing;
  // re-pricing with the same code (changing quantities) doesn't count again.
  const HOUR = 3_600_000;
  const code = coupon.trim().toUpperCase();
  const firstTry =
    code &&
    hitRateLimit(`coupon-seen:${ip}:${code}`, { limit: 1, windowMs: HOUR })
      .allowed;
  if (
    firstTry &&
    !hitRateLimit(`coupon-codes:${ip}`, { limit: 20, windowMs: HOUR }).allowed
  ) {
    resetRateLimit(`coupon-seen:${ip}:${code}`); // refused, so not "seen"
    return NextResponse.json(
      { error: "Too many codes tried. Please wait an hour and try again." },
      { status: 429 },
    );
  }

  const user = await getCurrentUser();
  return NextResponse.json(await priceCart(items, coupon, user, { state }));
}
