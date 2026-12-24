import type React from "react";

export interface DrawerProps {
  /** Show a skeleton in the body while its content loads. */
  loading?: boolean;
  /** Controlled. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Element that opens it, when uncontrolled. */
  trigger?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Accessible name when there is no `title`. */
  label?: string;
  /** More under the title, such as badges or tabs. */
  header?: React.ReactNode;
  children?: React.ReactNode;
  /** Buttons that stay in view at the bottom. */
  footer?: React.ReactNode;
  /** @default "right" */
  side?: "right" | "left" | "bottom";
  /** 340, 460 or 680px wide, or a number. Never wider than the screen. @default "md" */
  size?: "sm" | "md" | "lg" | number;
  /** @default true */
  closeOnOverlayClick?: boolean;
  /** @default "Close" */
  closeLabel?: string;
  style?: React.CSSProperties;
}

/** A panel that slides in from an edge, for looking into one item without leaving the list. */
export declare function Drawer(props: DrawerProps): React.JSX.Element;
