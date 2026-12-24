import type React from "react";

export type IllustrationName = "agent" | "inbox" | "search" | "documents" | "connect" | "secure" | "error" | "done";

export interface IllustrationProps {
  /** Render a skeleton in the drawing's footprint (see Skeleton). */
  loading?: boolean;
  /** Which scene to draw. @default "agent" */
  name?: IllustrationName;
  /** Width in px; the height is three quarters of it. @default 160 */
  size?: number;
  /** Accessible name. Without one the drawing is decorative. */
  label?: string;
  style?: React.CSSProperties;
}

/** A small line drawing for empty, error and success screens, coloured by the theme. */
export declare function Illustration(props: IllustrationProps): React.JSX.Element;
