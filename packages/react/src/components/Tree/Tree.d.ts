import type React from "react";

export interface TreeAction {
  /** Stable id, used as the key. */
  id?: string;
  /** Accessible name and tooltip, e.g. "More options" or "New channel in this group". Required: the button is icon-only. */
  label: string;
  /** `"more"` (three dots), `"add"` (plus), an SVG path `d` for a 24px outline icon, or any node. @default "more" */
  icon?: "more" | "add" | (string & {}) | React.ReactNode;
  /** Fired with the item the action sits on. Does not select or toggle the item. */
  onSelect?: (item: TreeItem) => void;
  disabled?: boolean;
}

export interface TreeItem {
  /** Stable id, reported to `onSelect` and matched against `selectedId` and `expandedIds`. Falls back to the label when it is a string. */
  id?: string;
  /** Row text. Truncates with an ellipsis on one line; the full text shows as a tooltip. */
  label: React.ReactNode;
  /** Plain text used for typeahead and the tooltip when `label` is not a string. */
  textValue?: string;
  /** Leading icon, any node (16px in `md`, 14px in `sm`). Decorative: hidden from assistive tech. */
  icon?: React.ReactNode;
  /** SVG path `d` for a 24px outline leading icon, drawn with the current colour. Ignored when `icon` is set. */
  iconPath?: string;
  /** Colour of the leading icon, as a token: `"var(--violet-700, #6d28d9)"`. @default fg3, or fg1 when selected */
  iconColor?: string;
  /** Child items, nested one level deeper with an elbow guide. */
  children?: TreeItem[];
  /** Whether a parent can be collapsed with a chevron. `false` keeps its children always shown, like a workspace root. @default true */
  collapsible?: boolean;
  /** Start this parent expanded when uncontrolled and `defaultExpandedIds` is not given. @default true */
  defaultExpanded?: boolean;
  /** Whether the row can be selected. Leaves and always-open parents are selectable; a collapsible parent only toggles unless you set this. */
  selectable?: boolean;
  /** Render the label as a link. Clicking the row or pressing Enter follows it. Uses `linkAs` when set. */
  href?: string;
  /** Trailing count or short text, monospace, e.g. `3`. Read out after the label. */
  badge?: React.ReactNode;
  /** Show an unread dot and read "Unread" after the label. The label also turns `fg1` and medium weight. */
  unread?: boolean;
  /** Icon buttons at the end of the row, shown on hover and keyboard focus (always on touch screens). */
  actions?: TreeAction[];
  /** Adds a last child row with a plus icon, such as "New channel", that calls `onAdd` with this item. */
  onAdd?: (item: TreeItem) => void;
  /** Text of the add row. @default "Add" */
  addLabel?: React.ReactNode;
  /** Set the label in monospace, for an identifier such as a file or table name. */
  mono?: boolean;
  /** Fired when this item is selected. */
  onSelect?: (item: TreeItem) => void;
  /** Dimmed; stays focusable but can't be selected or toggled. */
  disabled?: boolean;
}

export interface TreeProps {
  /** Render the skeleton for this component in its footprint (see Skeleton). */
  loading?: boolean;
  /** Placeholder rows while `loading`. @default 6 */
  loadingRows?: number;
  /** The tree. Top-level items are level 1; an item with `children` or `onAdd` is a parent. */
  items: TreeItem[];
  /** Accessible name of the tree. @default "Navigation" */
  label?: string;
  /** Id of the selected item. Controlled; pass `null` for none. Omit to let Tree track its own selection. */
  selectedId?: string | null;
  /** Initially selected id when uncontrolled. */
  defaultSelectedId?: string;
  /** Fired when an item is selected by click, Enter or Space, with its id and the item. */
  onSelect?: (id: string, item: TreeItem) => void;
  /** Ids of expanded parents. Controlled. */
  expandedIds?: string[];
  /** Initially expanded parents when uncontrolled. Without it, every parent starts open unless it sets `defaultExpanded: false`. */
  defaultExpandedIds?: string[];
  /** Fired when a parent opens or closes, with every expanded id and the change. */
  onExpandedChange?: (ids: string[], change: { id: string; item: TreeItem; expanded: boolean }) => void;
  /** Row size: `md` 32px rows and 14px text, `sm` 28px and 13px. @default "md" */
  size?: "sm" | "md";
  /** Draw elbow guides from each parent to its children. @default true */
  guides?: boolean;
  /** When row actions show: on hover and keyboard focus, or always. @default "hover" */
  showActions?: "hover" | "always";
  /** Component used for links instead of `<a>`, e.g. a router `Link`. It receives `href`. */
  linkAs?: React.ElementType;
  /** Screen-reader word for the unread dot. @default "Unread" */
  unreadLabel?: string;
  /** Text shown when `items` is empty. @default "Nothing here yet." */
  emptyLabel?: React.ReactNode;
  style?: React.CSSProperties;
}

/**
 * A navigable tree of nested items: projects and subprojects, groups of
 * channels, folders and files. Rows have icons, elbow guides, a selected
 * state, unread dots, badges, hover actions and an optional add row, and
 * follow the ARIA tree pattern with arrow keys, Home and End, and typeahead.
 */
export declare function Tree(props: TreeProps): React.JSX.Element;
