import type React from "react";

export type IllustrationName = "agent" | "inbox" | "search" | "documents" | "connect" | "secure" | "error" | "done"
  | "chat" | "approve" | "calendar" | "chart" | "gallery" | "team" | "mail" | "upload"
  | "key" | "locked" | "missing" | "offline" | "running" | "knowledge" | "billing" | "alerts"
  | "sign-on" | "roles" | "audit" | "approvals" | "policy" | "region" | "integrations" | "org" | "budget" | "servers" | "uptime" | "rollout";

export interface IllustrationProps {
  /** Render a skeleton in the drawing's footprint (see Skeleton). */
  loading?: boolean;
  /** Which scene to draw. @default "agent" */
  name?: IllustrationName;
  /** Width in px; the height is three quarters of it. @default 160 */
  size?: number;
  /** `"hover"` acts out the scene once when the drawing, or a link, button or `.pix-illustration-trigger` around it, is hovered or focused. Still under reduced motion. @default "hover" */
  animation?: "hover" | "none";
  /** Accessible name. Without one the drawing is decorative. */
  label?: string;
  style?: React.CSSProperties;
}

/** A small line drawing for empty, error and success screens, colored by the theme. */
export declare function Illustration(props: IllustrationProps): React.JSX.Element;
