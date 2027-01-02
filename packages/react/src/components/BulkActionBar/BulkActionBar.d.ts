import type React from "react";
import type { ButtonProps } from "../Button/Button";

export interface BulkAction {
  label: string;
  onSelect?: () => void;
  /** SVG path data on a 24px grid. */
  iconPath?: string;
  /** @default "outline" */
  variant?: ButtonProps["variant"];
  /** `danger` for a delete. */
  tone?: "default" | "danger";
  disabled?: boolean;
  /** Spinner in the button while it runs. */
  loading?: boolean;
}

export interface BulkActionBarProps {
  /** Render a skeleton in the bar's footprint (see Skeleton). */
  loading?: boolean;
  /** Rows selected. The bar is gone at 0. */
  count: number;
  /** What is selected, in the singular. @default "row" */
  noun?: string;
  /** @default the noun with an s */
  nounPlural?: string;
  /** A fact about the selection, such as its total. */
  detail?: React.ReactNode;
  /** Four at most; the main one last. */
  actions: BulkAction[];
  /** Adds a button that clears the selection. */
  onClear?: () => void;
  /** Stay at the bottom of the screen while the list scrolls. @default true */
  sticky?: boolean;
  style?: React.CSSProperties;
}
/** What to do with the rows a person selected, with their count and the actions that apply to all of them. */
export declare function BulkActionBar(props: BulkActionBarProps): React.JSX.Element;
