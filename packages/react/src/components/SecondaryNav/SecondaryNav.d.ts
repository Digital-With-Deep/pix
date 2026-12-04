import type React from "react";
import type { NavRailProps } from "../NavRail/NavRail";

export interface SecondaryNavItem {
  /** Stable id, reported to `onNavigate` and matched against `activeKey`. Falls back to the label when it is a string. */
  key?: string;
  /** Row text. Truncates with an ellipsis on one line. With `heading`, the text of a section label. */
  label: React.ReactNode;
  /** Render a section label that starts a new group of rows, instead of a row. */
  heading?: boolean;
  /** SVG path `d` for a 24px outline leading icon (Heroicons outline), drawn at 18px. */
  iconPath?: string;
  /** Any leading icon node, used instead of `iconPath`. Decorative: hidden from assistive tech. */
  icon?: React.ReactNode;
  /** Colour of the leading icon, as a token: `"var(--deficiency-2, #c2410c)"`. @default fg3, or fg1 when active */
  iconColor?: string;
  /** Trailing count, monospace, e.g. `8`. Read out as part of the row. */
  badge?: React.ReactNode;
  /** Short pill after the label, such as `"AI"`, `"New"` or `"Beta"`. */
  tag?: React.ReactNode;
  /** Render the row as a link. Uses `linkAs` when set. */
  href?: string;
  /** Dimmed; stays focusable but can't be chosen. */
  disabled?: boolean;
  /** Fired when this row is chosen. */
  onSelect?: (item: SecondaryNavItem) => void;
}

export interface SecondaryNavAction {
  /** Stable id, used as the key. */
  id?: string;
  /** Accessible name and tooltip. Required: the button is icon-only. */
  label: string;
  /** `"settings"`, `"add"`, `"more"`, an SVG path `d` for a 24px outline icon, or any node. @default "more" */
  icon?: "settings" | "add" | "more" | (string & {}) | React.ReactNode;
  onSelect?: () => void;
  disabled?: boolean;
}

export interface SecondaryNavProps {
  /** Render the skeleton for this component (and its rail) in its footprint (see Skeleton). */
  loading?: boolean;
  /** Placeholder rows while `loading`. @default the number of items, or 6 */
  loadingRows?: number;
  /** Panel title: the area this navigation belongs to, e.g. "Workflows". */
  title?: React.ReactNode;
  /** Line under the title, such as the workspace or signed-in account. */
  subtitle?: React.ReactNode;
  /** Icon buttons at the top right of the panel, such as settings. */
  actions?: SecondaryNavAction[];
  /** The views in this area. Rows with `heading: true` start a new section. */
  items: SecondaryNavItem[];
  /** Key of the active row. Controlled; pass `null` for none. Omit to let SecondaryNav track its own. */
  activeKey?: string | null;
  /** Initially active key when uncontrolled. */
  defaultActiveKey?: string;
  /** Fired when a row is chosen, with its key and the item. */
  onNavigate?: (key: string, item: SecondaryNavItem) => void;
  /** Content below the rows that scrolls with them, such as a `Tree` of groups people make. */
  children?: React.ReactNode;
  /** Slot pinned to the bottom of the panel, above a divider, such as a quick find `SearchField`. */
  footer?: React.ReactNode;
  /** Props for a `NavRail` drawn to the left of the panel for the app's top-level areas. Omit for the panel alone. */
  rail?: NavRailProps;
  /** Accessible name of the panel's navigation landmark. @default the title when it is a string, else "Section" */
  label?: string;
  /** Component used for links instead of `<a>`, e.g. a router `Link`. It receives `href`. */
  linkAs?: React.ElementType;
  /** Panel width in px, not counting the rail. @default 240 */
  width?: number;
  style?: React.CSSProperties;
}

/**
 * A second level of navigation: a titled panel that lists the views inside one area of an
 * app, with icons, counts, tags, sections, header actions and a footer slot. Pass `rail` to
 * draw a `NavRail` of top-level areas beside it, and put a `Tree` in `children` for groups
 * people create themselves.
 */
export declare function SecondaryNav(props: SecondaryNavProps): React.JSX.Element;
