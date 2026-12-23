import type React from "react";

export interface FeaturedIconProps {
  /** Render a skeleton in the tile's footprint (see Skeleton). */
  loading?: boolean;
  /** SVG path data on a 24px grid. */
  iconPath?: string;
  /** An icon node, such as one from @pix-ui/icons, instead of `iconPath`. */
  children?: React.ReactNode;
  /** @default "neutral" */
  tone?: "neutral" | "accent" | "info" | "warning" | "danger" | "control";
  /** Tinted, solid, outlined, or tinted with an outer ring. @default "soft" */
  variant?: "soft" | "solid" | "outline" | "ring";
  /** Tile of 32, 40, 48 or 56px. @default "md" */
  size?: "sm" | "md" | "lg" | "xl";
  /** @default "square" */
  shape?: "square" | "circle";
  /** Accessible name. Without one the icon is decorative. */
  label?: string;
  style?: React.CSSProperties;
}

/** An icon on a tinted, solid, outlined or ringed tile, to head a dialog, a card or an empty state. */
export declare function FeaturedIcon(props: FeaturedIconProps): React.JSX.Element;
