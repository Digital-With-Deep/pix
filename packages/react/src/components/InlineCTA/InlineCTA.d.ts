import type React from "react";

export interface InlineCTAProps {
  /** Render a skeleton in the panel's footprint (see Skeleton). */
  loading?: boolean;
  title?: React.ReactNode;
  /** One or two sentences on why it helps now. */
  children?: React.ReactNode;
  /** A FeaturedIcon. */
  icon?: React.ReactNode;
  /** A picture or an Illustration. */
  media?: React.ReactNode;
  /** One main button, and at most one more. */
  actions?: React.ReactNode;
  /** Buttons beside the text, or under it. @default "row" */
  layout?: "row" | "column";
  /** @default "surface" */
  tone?: "surface" | "muted";
  /** Adds a close button. */
  onDismiss?: () => void;
  /** @default "Dismiss" */
  dismissLabel?: string;
  style?: React.CSSProperties;
}

/** One offer inside a page: what it is, why it helps now, and the button to do it. */
export declare function InlineCTA(props: InlineCTAProps): React.JSX.Element;
