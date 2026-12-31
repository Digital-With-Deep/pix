import type React from "react";

export interface DescriptionListItem {
  /** @default the label */
  key?: string;
  label: React.ReactNode;
  /** Any content: text, an Amount, a MaskedValue, a Badge. */
  value?: React.ReactNode;
  /** One line under the value. */
  hint?: React.ReactNode;
  /** Shown when there is no value. @default "Not set" */
  empty?: string;
  /** Monospace, for ids and codes. */
  mono?: boolean;
  /** Adds a copy button. Pass the text when the value is not a string. */
  copy?: boolean | string;
  /** A small button at the end, such as Edit. */
  action?: React.ReactNode;
}

export interface DescriptionListProps {
  /** Render a skeleton in the list's footprint (see Skeleton). */
  loading?: boolean;
  items: (DescriptionListItem | false | null | undefined)[];
  /** `rows` puts the value beside its name, `between` at the far edge as on a receipt, `stacked` under it. @default "rows" */
  layout?: "rows" | "between" | "stacked";
  /** Most columns. They fold to one when there is less room. @default 1 */
  columns?: number;
  /** Width of the names in `rows`, in px. @default 160 */
  labelWidth?: number;
  /** Rules between rows. @default true */
  divider?: boolean;
  /** @default "md" */
  size?: "sm" | "md";
  style?: React.CSSProperties;
}
/** Facts about one thing, as names and values: the details of a payment, an account or a person. */
export declare function DescriptionList(props: DescriptionListProps): React.JSX.Element;
