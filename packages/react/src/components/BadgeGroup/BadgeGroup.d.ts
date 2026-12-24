import type React from "react";

export interface BadgeGroupProps {
  /** Render a skeleton in the pill's footprint (see Skeleton). */
  loading?: boolean;
  /** The short tag, such as "New" or "v2". */
  badge?: React.ReactNode;
  /** The news itself, on one line. Truncates with an ellipsis. */
  children?: React.ReactNode;
  /** Colour of the tag. @default "neutral" */
  tone?: "neutral" | "accent" | "info" | "warning" | "danger";
  /** Show a status dot in the tag. @default false */
  dot?: boolean;
  /** @default "md" */
  size?: "sm" | "md";
  /** Side the tag sits on. @default "start" */
  badgePosition?: "start" | "end";
  /** Makes the whole pill a link. */
  href?: string;
  /** Makes the whole pill a button. */
  onClick?: (event: React.MouseEvent<HTMLElement>) => void;
  /** Show the arrow. @default true when the pill is a link or button */
  arrow?: boolean;
  style?: React.CSSProperties;
}

/** A short tag and one line of news in a single pill, such as a new model or a policy change. */
export declare function BadgeGroup(props: BadgeGroupProps): React.JSX.Element;
