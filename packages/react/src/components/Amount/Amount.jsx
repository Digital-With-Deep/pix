import * as React from "react";
import { Skeleton } from "../Skeleton/Skeleton.jsx";
import { pixMono, srOnly } from "../../internal/basics.jsx";
import { formatAmount } from "../../internal/money.js";

export { formatAmount };

const Privacy = React.createContext(false);
const TONES = { neutral: "inherit", in: "var(--success-fg, #047857)", quiet: "var(--fg2, #52525b)" };
const SIZES = { sm: 12, md: 13, lg: 20, xl: 30 };

/** Hides every `Amount` inside it, for screen sharing and working in public. */
export function AmountPrivacy({ hidden = false, children }) {
  return <Privacy.Provider value={!!hidden}>{children}</Privacy.Provider>;
}

/** True when an `AmountPrivacy` above asks for amounts to be hidden. Use it for charts and other numbers of your own. */
export const useAmountPrivacy = () => React.useContext(Privacy);

/**
 * Money, set the same way everywhere: monospace with even digits, a real minus sign, and dots in
 * place of the number when an `AmountPrivacy` above hides it. Money in carries a plus as well as its color.
 */
export function Amount({ value, currency = "USD", locale = "en-US", sign = "auto", cents = true, compact = false, tone = "neutral", size, strong = false, struck = false, hidden, loading = false, style }) {
  const privacy = useAmountPrivacy();
  if (loading) return <Skeleton width={size === "xl" ? 180 : size === "lg" ? 120 : 72} height={SIZES[size] || 14} label="Loading amount" style={{ display: "inline-block", ...style }} />;
  const off = hidden != null ? hidden : privacy;
  const auto = tone === "auto" ? (value > 0 ? "in" : "neutral") : tone;
  const big = size === "lg" || size === "xl";
  const css = { fontFamily: pixMono, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", color: TONES[auto] || TONES.neutral, fontWeight: strong || big ? 600 : undefined,
    fontSize: size ? SIZES[size] || size : undefined, letterSpacing: big ? "-0.02em" : undefined, lineHeight: big ? 1.2 : undefined, textDecoration: struck ? "line-through" : undefined, ...style };
  if (value == null) return <span style={css}><span aria-hidden="true">–</span><span style={srOnly}>No amount</span></span>;
  if (off) return <span style={css}><span aria-hidden="true">{"\u2022".repeat(5)}</span><span style={srOnly}>Amount hidden</span></span>;
  return <span style={css}>{formatAmount(value, { currency, locale, sign: tone === "auto" && value > 0 ? "always" : sign, cents, compact })}</span>;
}
