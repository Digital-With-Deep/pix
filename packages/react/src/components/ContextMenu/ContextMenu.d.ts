import type React from "react";

export interface ContextMenuItem {
  label?: string;
  /** Leading icon node. Decorative. */
  icon?: React.ReactNode;
  /** SVG path data on a 24px grid, instead of `icon`. */
  iconPath?: string;
  /** Shortcut hint at the end of the row. Display only. */
  shortcut?: string;
  /** Red ink for a destructive action. */
  tone?: "default" | "danger";
  disabled?: boolean;
  onSelect?: () => void;
  /** Render a rule instead of an item. */
  separator?: boolean;
  /** Render a small heading instead of an item. */
  heading?: string;
}

export interface ContextMenuProps {
  /** Render a skeleton in place of the area (see Skeleton). */
  loading?: boolean;
  items: ContextMenuItem[];
  /** The area that answers to right-click. */
  children?: React.ReactNode;
  /** Accessible name of the menu. @default "Actions" */
  label?: string;
  /** Minimum menu width in px. @default 220 */
  width?: number;
  /** Leave the browser's own menu in place. */
  disabled?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Applied to the wrapping area. */
  style?: React.CSSProperties;
}

/** Actions on right-click, long press, the Menu key or Shift+F10, for the area it wraps. Offer the same actions in a visible Menu too. */
export declare function ContextMenu(props: ContextMenuProps): React.JSX.Element;
