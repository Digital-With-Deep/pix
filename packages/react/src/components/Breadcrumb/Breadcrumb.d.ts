import type React from "react";

export interface BreadcrumbItem {
  /** What the level is called. Strings longer than `itemMaxWidth` truncate and show in full on hover. */
  label: React.ReactNode;
  /** Where the level lives. Renders an `<a>` (or `linkAs`). Leave out for a level that can't be opened. */
  href?: string;
  /** Click handler, for client-side routing or levels without an `href` (renders a `<button>`). */
  onClick?: (event: React.MouseEvent) => void;
  /** Optional leading icon, hidden from assistive tech. */
  icon?: React.ReactNode;
  /** Set the label in monospace, for identifiers such as run IDs or model names. */
  mono?: boolean;
  /** Marks this level as the current page. Defaults to the last item. */
  current?: boolean;
}

export interface BreadcrumbProps {
  /** Render the skeleton for this component in its footprint (see Skeleton). */
  loading?: boolean;
  /** The trail, from the top level down to the current page. The last item is the current page unless one sets `current`. */
  items: BreadcrumbItem[];
  /** The mark between levels. Default `"chevron"`. Any node works; it's always hidden from assistive tech. */
  separator?: "chevron" | "slash" | React.ReactNode;
  /** Collapse the middle of the trail into an expand button once it has more than this many items. Off by default. */
  maxItems?: number;
  /** Items kept before the collapsed run. Default 1. */
  itemsBeforeCollapse?: number;
  /** Items kept after the collapsed run, including the current page. Default 2. */
  itemsAfterCollapse?: number;
  /** Default `"md"` (13px). `"sm"` (12px) suits dense headers and panels. */
  size?: "sm" | "md";
  /** Widest a level may grow before it truncates, in px. The current page gets 1.4x this. Default 220. */
  itemMaxWidth?: number;
  /** Component used for links, such as a router's `Link`. It receives `href`, `onClick`, `title` and `style`. Default `"a"`. */
  linkAs?: React.ElementType;
  /** Accessible name of the `nav` landmark. Default `"Breadcrumb"`. */
  label?: string;
  /** Accessible name of the expand button. Default "Show N more levels". */
  expandLabel?: string;
  style?: React.CSSProperties;
}
export declare function Breadcrumb(props: BreadcrumbProps): React.JSX.Element;
