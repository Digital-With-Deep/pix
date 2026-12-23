import type React from "react";

export interface RatingProps {
  /** Render a skeleton in the stars' footprint (see Skeleton). */
  loading?: boolean;
  /** Stars given. Controlled. A `readOnly` rating may be a fraction. */
  value?: number;
  /** @default 0 */
  defaultValue?: number;
  onChange?: (value: number) => void;
  /** @default 5 */
  max?: number;
  /** Show an average instead of a control. @default false */
  readOnly?: boolean;
  disabled?: boolean;
  /** Accessible name. @default "Rating" */
  label?: string;
  /** One word or two for each star, shown beside them and read out, such as "Wrong" to "Ready to send". */
  descriptions?: string[];
  /** Number of ratings behind the average. */
  count?: number;
  /** Show the average as a number. @default false */
  showValue?: boolean;
  /** Star of 16, 22 or 30px, or a number. @default "md" */
  size?: "sm" | "md" | "lg" | number;
  /** Native radio name; generated when omitted. */
  name?: string;
  style?: React.CSSProperties;
}

/** Stars for rating an answer or a run, or for showing an average. */
export declare function Rating(props: RatingProps): React.JSX.Element;
