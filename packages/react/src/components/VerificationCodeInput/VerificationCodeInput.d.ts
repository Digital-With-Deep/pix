import type React from "react";

export interface VerificationCodeInputProps {
  /** Render a skeleton in the field's footprint (see Skeleton). */
  loading?: boolean;
  /** Characters in the code. @default 6 */
  length?: number;
  /** The code so far. Controlled. */
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Fired once every box is filled, by typing, pasting or autofill. */
  onComplete?: (value: string) => void;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  /** Replaces the hint, outlines the boxes and is announced. */
  error?: React.ReactNode;
  /** Digits only, or letters and digits. @default "numeric" */
  type?: "numeric" | "alphanumeric";
  /** Put a dash after every so many boxes, such as 3. */
  groupSize?: number;
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  autoFocus?: boolean;
  disabled?: boolean;
  id?: string;
  name?: string;
  style?: React.CSSProperties;
}

/** Boxes for a one-time code over one real input, so paste and text-message autofill work. */
export declare function VerificationCodeInput(props: VerificationCodeInputProps): React.JSX.Element;
