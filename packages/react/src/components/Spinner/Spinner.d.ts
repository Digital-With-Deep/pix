import type React from "react";

export interface SpinnerProps {
  /** @default "ring" */
  variant?: "ring" | "dots" | "bars";
  /** 16, 24 or 40px, or a number. @default "md" */
  size?: "sm" | "md" | "lg" | number;
  /** What is happening. Always read out. @default "Loading" */
  label?: string;
  /** Show the label beside the mark. @default false */
  showLabel?: boolean;
  /** A second line under a shown label, such as the current step. */
  detail?: React.ReactNode;
  /** Text beside the mark or under it. @default "row" */
  layout?: "row" | "column";
  /** CSS colour of the mark. @default the text colour */
  color?: string;
  style?: React.CSSProperties;
}

/** Work under way with no known length. When the shape of the content is known, use a Skeleton; when the length is, use Progress. */
export declare function Spinner(props: SpinnerProps): React.JSX.Element;
