import type React from "react";

export interface GlobalSearchItem {
  /** Stable id, used for `recent` and as the key. */
  id: string;
  /** The result's name. Matched against the search, with matched letters in bold. */
  label: string;
  /** One line under the label, such as where the result lives. Searched too. */
  description?: React.ReactNode;
  /** Section heading the result is listed under, such as "Projects" or "People". Groups appear in the order they first appear in `items`. */
  group?: string;
  /** Leading icon node. Decorative: hidden from assistive tech. */
  icon?: React.ReactNode;
  /** Extra words the search matches that are not shown, such as aliases. */
  keywords?: string[];
  /** Short shortcut hint shown at the end of the row, e.g. `"G P"`. Display only. */
  shortcut?: string;
  /** Show the label in monospace, for ids, channel and agent names. */
  mono?: boolean;
  /** Opened with `window.location` when chosen and neither `onSelect` is given. */
  href?: string;
  /** Dimmed and can't be chosen. */
  disabled?: boolean;
  /** Fired when this result is chosen. */
  onSelect?: (item: GlobalSearchItem) => void;
}

export interface GlobalSearchProps {
  /** Render a skeleton in the trigger's footprint (see Skeleton). */
  loading?: boolean;
  /** Everything the search can find. Filtered word by word against label, description, group, id and keywords. */
  items: GlobalSearchItem[];
  /** Fired when a result is chosen, after the panel closes. */
  onSelect?: (item: GlobalSearchItem) => void;
  /** Fired as the search text changes, to fetch results from a server. Pass the new results as `items`. */
  onQueryChange?: (query: string) => void;
  /** Ids of items listed first, under `recentLabel`, while the search box is empty. */
  recent?: string[];
  /** @default "Recent" */
  recentLabel?: string;
  /** Text in the trigger and the search box. @default "Search" */
  placeholder?: string;
  /** Accessible name of the trigger, dialog and results. @default "Search" */
  label?: string;
  /** Shown when nothing matches, followed by the search text. @default "No results" */
  emptyMessage?: React.ReactNode;
  /** Letter that opens the search with Cmd (Mac) or Ctrl (elsewhere), shown in the trigger. Pass `false` to turn the shortcut off. @default "k" */
  shortcut?: string | false;
  /** Whether the panel is open. Controlled. */
  open?: boolean;
  /** Initially open when uncontrolled. @default false */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Most results listed for a search. @default 50 */
  maxResults?: number;
  /** `"field"`: a search-field-like button with the shortcut. `"icon"`: an icon-only button, for narrow headers. @default "field" */
  variant?: "field" | "icon";
  /** Trigger width for `variant="field"`. @default 240 */
  width?: number | string;
  /** Replaces the keyboard hints at the bottom of the panel. */
  footer?: React.ReactNode;
  disabled?: boolean;
  /** Style for the trigger. */
  style?: React.CSSProperties;
}

/**
 * A search for the whole app: a field-like trigger (or an icon button) that opens a modal
 * panel with a search box and grouped results, recent items first. Cmd+K or Ctrl+K opens it
 * from anywhere. Arrow keys move, Enter opens the result and Escape clears, then closes.
 */
export declare function GlobalSearch(props: GlobalSearchProps): React.JSX.Element;
