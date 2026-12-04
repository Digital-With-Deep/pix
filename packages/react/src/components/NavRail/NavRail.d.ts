import type React from "react";

export interface NavRailItem {
  /** Stable id, reported to `onNavigate` and matched against `activeKey`. Falls back to the label. */
  key?: string;
  /** Accessible name and the tooltip shown on hover and keyboard focus. Required: the rail shows icons only. */
  label: string;
  /** SVG path `d` for a 24px outline icon (Heroicons outline), drawn at 20px with the current colour. */
  iconPath?: string;
  /** Any icon node, used instead of `iconPath`. Decorative: hidden from assistive tech. */
  icon?: React.ReactNode;
  /** `true` shows a blue dot for new activity; a number or short text shows a count in the corner. Both are added to the accessible name. */
  badge?: boolean | number | string;
  /** Render the item as a link. Uses `linkAs` when set. */
  href?: string;
  /** Dimmed; stays focusable but can't be chosen. */
  disabled?: boolean;
  /** Fired when this item is chosen. */
  onSelect?: (item: NavRailItem) => void;
}

export interface NavRailProps {
  /** Render the skeleton for this component in its footprint (see Skeleton). */
  loading?: boolean;
  /** Top-level destinations, stacked from the top. */
  items: NavRailItem[];
  /** Destinations pinned to the bottom, such as notifications, help or sign out. */
  footerItems?: NavRailItem[];
  /** Slot above the items, such as a brand mark or workspace avatar. */
  header?: React.ReactNode;
  /** Slot at the very bottom, such as the signed-in person's avatar. */
  footer?: React.ReactNode;
  /** Key of the active item. Controlled; pass `null` for none. Omit to let NavRail track its own. */
  activeKey?: string | null;
  /** Initially active key when uncontrolled. */
  defaultActiveKey?: string;
  /** Fired when an item is chosen, with its key and the item. */
  onNavigate?: (key: string, item: NavRailItem) => void;
  /** Accessible name of the navigation landmark. @default "Main" */
  label?: string;
  /** Word added to an item's accessible name when `badge` is `true`. @default "New activity" */
  dotLabel?: string;
  /** Component used for links instead of `<a>`, e.g. a router `Link`. It receives `href`. */
  linkAs?: React.ElementType;
  /** Width in px. @default 56 */
  width?: number;
  style?: React.CSSProperties;
}

/**
 * A narrow column of icon-only destinations for an app's top-level areas, with a tooltip on
 * hover and focus, an active state, and dots or counts for new activity. Pair it with
 * `SecondaryNav` for a two-level sidebar, or pass it to SecondaryNav's `rail` prop.
 */
export declare function NavRail(props: NavRailProps): React.JSX.Element;
