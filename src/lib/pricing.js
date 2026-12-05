// Order maths, shared by the cart, checkout and invoice so they always agree.
// All amounts are whole paise. Selling prices include GST.

export const MAX_LINE_QTY = 99;

// Coupon discount on the lines it applies to. `lines`: [{ lineTotal, eligible }].
export function couponDiscount(coupon, lines) {
  const eligible = lines
    .filter((l) => l.eligible)
    .reduce((s, l) => s + l.lineTotal, 0);
  if (!eligible) return 0;
  if (coupon.type === "fixed") return Math.min(coupon.value, eligible);
  const off = Math.round((eligible * coupon.value) / 100);
  return Math.min(off, coupon.maxDiscount ?? off, eligible);
}

// Spread `discount` over the eligible lines in proportion to their value,
// so the shares add up exactly. Returns one share per line (0 if not eligible).
export function spreadDiscount(discount, lines) {
  const eligible = lines.map((l) => (l.eligible ? l.lineTotal : 0));
  const total = eligible.reduce((s, v) => s + v, 0);
  if (!discount || !total) return lines.map(() => 0);
  const exact = eligible.map((v) => (discount * v) / total);
  const shares = exact.map(Math.floor);
  let left = discount - shares.reduce((s, v) => s + v, 0);
  const order = exact
    .map((v, i) => [v - shares[i], i])
    .sort((a, b) => b[0] - a[0]);
  for (const [, i] of order) {
    if (!left) break;
    shares[i]++;
    left--;
  }
  return shares;
}

// Totals for an order. `lines`: [{ unitPrice, qty, gstRate, eligible }].
// `interState` decides IGST versus CGST+SGST; null when the delivery state
// isn't known yet (the cart), in which case only the GST total is given.
export function orderTotals(
  lines,
  { coupon = null, interState = null, shipping = 0 } = {},
) {
  const priced = lines.map((l) => ({ ...l, lineTotal: l.unitPrice * l.qty }));
  const subtotal = priced.reduce((s, l) => s + l.lineTotal, 0);
  const discount = coupon ? couponDiscount(coupon, priced) : 0;
  const shares = spreadDiscount(discount, priced);

  let taxable = 0;
  let cgst = 0;
  let sgst = 0;
  let igst = 0;
  const taxed = priced.map((l, i) => {
    const net = l.lineTotal - shares[i];
    const base = Math.round((net * 100) / (100 + l.gstRate));
    const gst = net - base;
    taxable += base;
    if (interState) igst += gst;
    else {
      const half = Math.floor(gst / 2);
      cgst += half;
      sgst += gst - half;
    }
    return { ...l, discount: shares[i], taxable: base, gst };
  });

  return {
    lines: taxed,
    subtotal,
    discount,
    taxable,
    gst: cgst + sgst + igst,
    cgst: interState === null ? 0 : cgst,
    sgst: interState === null ? 0 : sgst,
    igst,
    shipping,
    total: subtotal - discount + shipping,
  };
}

// Shipping for an order worth `amount` paise (after coupon), from the shop's
// settings in rupees. TODO(Amigos): once a fee is set, decide how its GST is
// shown on the invoice (it is added to the total as-is for now).
export function shippingCharge(
  amount,
  { shippingFeeInr, freeShippingThresholdInr },
) {
  if (!shippingFeeInr || amount === 0) return 0;
  if (freeShippingThresholdInr && amount >= freeShippingThresholdInr * 100)
    return 0;
  return shippingFeeInr * 100;
}
