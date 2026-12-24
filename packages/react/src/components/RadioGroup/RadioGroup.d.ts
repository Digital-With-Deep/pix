import type React from "react";
export interface RadioOption {
  value: string;
  label: string;
  description?: React.ReactNode;
  disabled?: boolean;
  /** Icon node before the text, in the `cards` variant. Decorative. */
  icon?: React.ReactNode;
  /** Short text at the end of the card, such as a price. */
  meta?: React.ReactNode;
}
export interface RadioGroupProps {
  /** Render the skeleton for this component in its footprint (see Skeleton). */
  loading?: boolean;
  options: RadioOption[];
  value?: string | null;
  onChange?: (value: string, option: RadioOption) => void;
  /** Uppercase group label, wired with aria-labelledby. */
  label?: string;
  /** Helper text under the options, linked with `aria-describedby`. */
  hint?: React.ReactNode;
  /** Replaces the hint in claim red, outlines unselected options in red and sets `aria-invalid` on the group. */
  error?: React.ReactNode;
  /** Native radio name; generated when omitted. */
  name?: string;
  disabled?: boolean;
  /** Bordered cards instead of a plain list, for plans, models or agent types. @default "list" */
  variant?: "list" | "cards";
  /** Most cards in a row; they wrap when there is less room. @default 1 */
  columns?: number;
  style?: React.CSSProperties;
}
/** Two to five mutually exclusive choices that each need a sentence of explanation. Longer lists: use Select. */
export declare function RadioGroup(props: RadioGroupProps): React.JSX.Element;
