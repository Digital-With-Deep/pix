// Money as text, shared by Amount, AmountField, StatementTable and InvoicePreview.
const cache = new Map();
function formatter(locale, options) {
  const key = locale + JSON.stringify(options);
  if (!cache.has(key)) cache.set(key, new Intl.NumberFormat(locale, options));
  return cache.get(key);
}

/**
 * An amount in words a person reads: "$1,204.50", "−$48.00", "+$2.4M".
 * The minus sign is a real minus, so it lines up with the plus and is read as "minus".
 */
export function formatAmount(value, { currency = "USD", locale = "en-US", sign = "auto", cents = true, compact = false, accounting = false } = {}) {
  const n = Number(value) || 0;
  // The least digits are set too: engines disagree on "$1M" or "$1.0M" by default, and a page must read the same on the server.
  const digits = compact ? { notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: Math.abs(n) >= 1e4 ? 1 : 0 } : cents ? null : { minimumFractionDigits: 0, maximumFractionDigits: 0 };
  let text;
  try { text = formatter(locale, { style: "currency", currency, ...digits }).format(Math.abs(n)); }
  catch (e) { text = `${Math.abs(n).toFixed(cents ? 2 : 0)} ${currency}`; }
  if (accounting) return n < 0 ? `(${text})` : text;
  const mark = sign === "never" ? "" : n < 0 ? "\u2212" : n > 0 && sign === "always" ? "+" : "";
  return mark + text;
}

/** The currency's symbol on its own, such as "$" or "€". */
export function currencySymbol(currency = "USD", locale = "en-US") {
  try { return formatter(locale, { style: "currency", currency }).formatToParts(0).find((p) => p.type === "currency").value; }
  catch (e) { return currency; }
}

/** Decimal places the currency uses: 2 for USD, 0 for JPY. */
export function currencyDigits(currency = "USD", locale = "en-US") {
  try { return formatter(locale, { style: "currency", currency }).resolvedOptions().maximumFractionDigits; }
  catch (e) { return 2; }
}
