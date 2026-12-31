import type React from "react";

type AmountNativeProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "defaultValue" | "onChange" | "size" | "style" | "children">;

export interface AmountPreset {
  value: number;
  /** @default the amount */
  label?: string;
}

export interface AmountFieldProps extends AmountNativeProps {
  /** Render a skeleton in the field's footprint (see Skeleton). */
  loading?: boolean;
  /** Visible label. Without one, pass `aria-label`. */
  label?: React.ReactNode;
  /** One line under the field, such as the balance available. */
  hint?: React.ReactNode;
  /** Replaces the hint and marks the field invalid. */
  error?: React.ReactNode;
  /** Controlled. `null` is an empty field. */
  value?: number | null;
  /** @default null */
  defaultValue?: number | null;
  /** The number, or `null` when the field is empty. */
  onChange?: (value: number | null) => void;
  /** ISO 4217 code, which also sets the decimal places. @default "USD" */
  currency?: string;
  /** @default "en-US" */
  locale?: string;
  /** Amounts to pick with one press, such as the minimum due and the full balance. */
  presets?: (number | AmountPreset)[];
  /** `lg` for a page whose one question is the amount. @default "md" */
  size?: "md" | "lg";
  inputRef?: React.Ref<HTMLInputElement>;
  style?: React.CSSProperties;
}
/** Type an amount of money, with the currency shown, separators added for you and amounts to pick. */
export declare function AmountField(props: AmountFieldProps): React.JSX.Element;
