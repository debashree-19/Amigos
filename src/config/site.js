// Business details shown across the store.
// TODO(Amigos): fill in the empty values before launch.
// Empty values are hidden in the UI rather than shown as placeholders.
export const site = {
  name: "Amigos",
  legalName: "Amigos Global Solutions Private Limited",
  tagline: "Test & Measurement Instruments",
  description:
    "Distributor of RIGOL, HIOKI and OWON test and measurement instruments. Based in Ambala, Haryana since 2022.",
  address: {
    line1: "Building No. 527, Shakti Nagar",
    city: "Ambala City",
    state: "Haryana",
    pincode: "134003",
    country: "India",
  },
  phone: "+91-7056115255",
  email: "sushil@amigosolutions.net",
  whatsapp: "917056115255", // country code + number, for wa.me links
  gstin: "06ABECA5424C1Z6", // 06 = Haryana: CGST+SGST for Haryana buyers, IGST otherwise
  // TODO(Amigos): shipping charges are awaiting the client's decision.
  // Fee per order in rupees (incl. GST); 0 = free shipping on every order.
  shippingFeeInr: 0,
  // Orders at or above this (after coupon) ship free; 0 = no free-shipping threshold.
  freeShippingThresholdInr: 0,
};
