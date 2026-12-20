// Meta WhatsApp Business Platform: per-message rates for messages to Indian numbers (INR, before 18% GST).
// Source: Meta pricing page / INR rate card (checked Dec 2026). Meta changes these; update here only.
export const META_RATES_AS_OF = "Dec 2026";
export const META_GST = 0.18;
export const META_RATES = [
  {
    key: "marketing",
    label: "Marketing",
    note: "Offers, promotions, campaigns",
    rate: 0.8631,
  },
  {
    key: "utility",
    label: "Utility",
    note: "Order / booking / account updates",
    rate: 0.115,
  },
  {
    key: "authentication",
    label: "Authentication",
    note: "OTPs and login codes",
    rate: 0.115,
  },
  {
    key: "service",
    label: "Service (customer replied first)",
    note: "Free for the first 1,000 / month per number",
    rate: 0,
  },
];
export const inr = (n, d = 2) =>
  `₹${Number(n).toLocaleString("en-IN", { minimumFractionDigits: d, maximumFractionDigits: d })}`;
