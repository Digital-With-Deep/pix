import type React from "react";

export interface ProgressProps {
  /** Render a skeleton in the bar's or ring's footprint (see Skeleton). */
  loading?: boolean;
  /** How far it is. Leave it out when the length is unknown. */
  value?: number;
  /** @default 100 */
  max?: number;
  /** @default "bar" */
  variant?: "bar" | "ring";
  /** What is progressing. Also the accessible name. */
  label?: React.ReactNode;
  /** One line under it, such as what is happening now. */
  hint?: React.ReactNode;
  /** Show the number. @default true with a label, or in a ring of 56px and up */
  showValue?: boolean;
  /** Turns the value into text, such as "18 of 40 files". @default a percentage */
  formatValue?: (value: number, max: number) => string;
  /** @default "neutral" */
  tone?: "neutral" | "accent" | "info" | "warning" | "danger";
  /** Bar height, or ring width: 40, 64, 104px or a number. @default "md" */
  size?: "sm" | "md" | "lg" | number;
  /** Content in the middle of a ring, instead of the number. */
  children?: React.ReactNode;
  style?: React.CSSProperties;
}

/** How far one task has got, as a bar or a ring, with a moving state for when the length is unknown. */
export declare function Progress(props: ProgressProps): React.JSX.Element;
