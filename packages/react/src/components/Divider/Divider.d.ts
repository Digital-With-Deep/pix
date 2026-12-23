import type React from "react";

export interface DividerProps {
  /** Render a skeleton in place of the rule (see Skeleton). */
  loading?: boolean;
  /** Text on the rule, such as "or" or "New messages". */
  label?: string;
  /** Any content on the rule, instead of `label`. */
  children?: React.ReactNode;
  /** A button at the end of the rule. */
  action?: React.ReactNode;
  /** Where the content sits. @default "center" */
  align?: "start" | "center" | "end";
  /** @default "neutral" */
  tone?: "neutral" | "accent" | "danger";
  /** @default "horizontal" */
  orientation?: "horizontal" | "vertical";
  /** @default false */
  dashed?: boolean;
  style?: React.CSSProperties;
}

/** A rule between two parts, with an optional word, icon or button on it. */
export declare function Divider(props: DividerProps): React.JSX.Element;
