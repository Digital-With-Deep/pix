import type React from "react";

export interface HeaderNavItem {
  /** Reported to `onNavigate`. @default the label */
  key?: string;
  label: string;
  /** SVG path data on a 24px grid. */
  iconPath?: string;
  badge?: React.ReactNode;
  /** Renders a link. Without it the item is a button. */
  href?: string;
  disabled?: boolean;
}

export interface HeaderNavProps {
  /** Render a skeleton in the header's footprint (see Skeleton). */
  loading?: boolean;
  /** Logo and name. */
  brand?: React.ReactNode;
  /** The main places, seven at most. */
  items: HeaderNavItem[];
  /** Key of the current place. Controlled. */
  activeKey?: string;
  defaultActiveKey?: string;
  onNavigate?: (key: string, item: HeaderNavItem) => void;
  /** Search, notifications and the account menu, at the end. */
  actions?: React.ReactNode;
  /** A second row of places inside the current one. */
  subItems?: HeaderNavItem[];
  activeSubKey?: string;
  onSubNavigate?: (key: string, item: HeaderNavItem) => void;
  /** Accessible name of the main landmark. @default "Main" */
  label?: string;
  /** Accessible name of the second row. @default "Section" */
  subLabel?: string;
  /** Header width in px under which the links move into a drawer. @default 720 */
  collapseAt?: number;
  /** Widest the content gets, to line up with the page. */
  maxWidth?: number | string;
  /** Link component for client-side routing, such as Next's Link. */
  linkAs?: React.ElementType;
  style?: React.CSSProperties;
}

/** An app header with the main places across the top, for apps with few areas. On narrow screens the links move into a drawer. */
export declare function HeaderNav(props: HeaderNavProps): React.JSX.Element;
