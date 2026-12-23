import type React from "react";

export interface PaymentCardProps {
  /** Render a skeleton in the card's footprint (see Skeleton). */
  loading?: boolean;
  /** What the card is for, such as "Research agent" or "Team card". */
  label?: string;
  /** Name on the card, or who owns it. */
  name?: string;
  /** Last four digits. Anything longer is cut to four, so a full number never shows. */
  last4?: string | number;
  /** Expiry as shown, such as "08/29". */
  expiry?: string;
  /** Card network, as text. */
  network?: React.ReactNode;
  /** @default "active" */
  status?: "active" | "frozen" | "canceled";
  /** Amount spent this period. */
  spent?: number;
  /** Spending limit for the period. Adds the meter. */
  limit?: number;
  /** ISO 4217 code. @default "USD" */
  currency?: string;
  /** Locale for amounts. @default "en-US" */
  locale?: string;
  /** @default "dark" */
  look?: "dark" | "accent" | "light";
  /** @default 320 */
  width?: number;
  style?: React.CSSProperties;
}

/** A payment card shown by its last four digits, for billing pages and for agents that may spend within a limit. */
export declare function PaymentCard(props: PaymentCardProps): React.JSX.Element;
