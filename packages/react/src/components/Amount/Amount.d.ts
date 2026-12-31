import type React from "react";

export interface FormatAmountOptions {
  /** ISO 4217 code. @default "USD" */
  currency?: string;
  /** @default "en-US" */
  locale?: string;
  /** `auto` marks amounts below zero, `always` adds a plus to money in, `never` leaves the sign out. @default "auto" */
  sign?: "auto" | "always" | "never";
  /** @default true */
  cents?: boolean;
  /** "$2.4M" in place of "$2,400,000.00". @default false */
  compact?: boolean;
  /** Parentheses for amounts below zero, as financial statements do. @default false */
  accounting?: boolean;
}
/** Money as text: "$1,204.50", "−$48.00", "$2.4M". */
export declare function formatAmount(value: number, options?: FormatAmountOptions): string;

export interface AmountProps {
  /** Render a skeleton in the amount's footprint (see Skeleton). */
  loading?: boolean;
  /** Below zero is money out. `null` shows a dash. */
  value: number | null | undefined;
  /** ISO 4217 code. @default "USD" */
  currency?: string;
  /** @default "en-US" */
  locale?: string;
  /** `auto` marks amounts below zero, `always` adds a plus to money in, `never` leaves the sign out. @default "auto" */
  sign?: "auto" | "always" | "never";
  /** Show cents. Turn off for headline totals. @default true */
  cents?: boolean;
  /** "$2.4M" in place of "$2,400,000.00". @default false */
  compact?: boolean;
  /** `auto` gives money in a plus and the success color, and leaves money out in normal ink. @default "neutral" */
  tone?: "neutral" | "auto" | "in" | "quiet";
  /** 12, 13, 20 or 30px. Follows the text around it when left out. */
  size?: "sm" | "md" | "lg" | "xl";
  /** @default false */
  strong?: boolean;
  /** A line through it, for a payment that failed or was canceled. Say so in words nearby. @default false */
  struck?: boolean;
  /** Dots in place of the number. @default what the nearest AmountPrivacy says */
  hidden?: boolean;
  style?: React.CSSProperties;
}
/** Money, set the same way everywhere: monospace, even digits, a real minus sign, and hidden when the page is private. */
export declare function Amount(props: AmountProps): React.JSX.Element;

export interface AmountPrivacyProps {
  /** Hide every amount inside. @default false */
  hidden?: boolean;
  children?: React.ReactNode;
}
/** Hides every `Amount` inside it, for screen sharing and working in public. */
export declare function AmountPrivacy(props: AmountPrivacyProps): React.JSX.Element;
/** True when an `AmountPrivacy` above asks for amounts to be hidden. */
export declare function useAmountPrivacy(): boolean;
