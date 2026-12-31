import type React from "react";

export interface MaskedValueProps {
  /** Render a skeleton in the value's footprint (see Skeleton). */
  loading?: boolean;
  /** The whole secret. It reaches the page as text once revealed, so send only what this person may see. */
  value: string;
  /** Characters left showing at the end. `0` hides all of it. @default 4 */
  last?: number;
  /** What it is, for the buttons and screen readers: "account number", "API key". @default "value" */
  label?: string;
  /** Controlled. */
  revealed?: boolean;
  /** @default false */
  defaultRevealed?: boolean;
  onRevealedChange?: (revealed: boolean) => void;
  /** Seconds until it hides itself again. `0` leaves it open. @default 30 */
  hideAfter?: number;
  /** Show the copy button. @default true */
  copy?: boolean;
  /** Show the reveal button. @default true */
  reveal?: boolean;
  style?: React.CSSProperties;
}
/** A secret shown by its last characters, with buttons to reveal and copy it. */
export declare function MaskedValue(props: MaskedValueProps): React.JSX.Element;
