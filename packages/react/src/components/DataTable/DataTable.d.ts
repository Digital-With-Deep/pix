import type React from "react";
export interface DataTableColumn<Row = any> {
  /** Row property this column reads. Also its React key. */
  key: string;
  label: string;
  align?: "left" | "right" | "center";
  /** Adds the sort affordance and enables asc → desc → off cycling on click. */
  sortable?: boolean;
  /** Sort numerically and render with tabular figures. */
  numeric?: boolean;
  /** Render the cell in primary ink at 600 weight (identity columns). */
  strong?: boolean;
  /** Custom cell renderer. Receives the whole row. */
  render?: (row: Row) => React.ReactNode;
  /** What to sort by, when the row property is not it. */
  sortValue?: (row: Row) => string | number;
  /** Leave the column out while the table is narrower than this many px, for details a phone can go without. */
  hideBelow?: number;
}

export interface DataTableFilter {
  /** Row property this dropdown filters on. */
  key: string;
  options: string[];
  /** Label for the pass-through option. Default "All". @default "All" */
  allLabel?: string;
}

export interface DataTableProps<Row = any> {
  /** Render the skeleton for this component in its footprint (see Skeleton). */
  loading?: boolean;
  /** Number of placeholder rows while `loading`. Default 5. @default 5 */
  skeletonRows?: number;
  columns: DataTableColumn<Row>[];
  rows: Row[];
  /** Checkboxes to pick rows with, and one in the heading for every row the filters let through. Rows need an `id`. Pair it with `BulkActionBar`. @default false */
  selectable?: boolean;
  /** Ids of the picked rows. Controlled. */
  selected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  /** Names a row for its checkbox. @default the first column */
  rowLabel?: (row: Row) => string;
  /** Put rows under headings, by a row property or a function. Groups come in the order they first appear. */
  groupBy?: string | ((row: Row) => string);
  /** What a heading shows. @default the group's name and its number of rows */
  renderGroup?: (group: string, rows: Row[]) => React.ReactNode;
  /** A last row for totals: content by column key, or a function of the column and the rows the filters let through. */
  footer?: Record<string, React.ReactNode> | ((column: DataTableColumn<Row>, rows: Row[]) => React.ReactNode);
  /** Rows shown at first, with a button for more. */
  pageSize?: number;
  /** Id of the row whose details are open beside the table. */
  activeId?: string | null;
  /** Leave out the frame, for use inside a Card. @default false */
  bare?: boolean;
  /** Free-text filter across every column. Default true. @default true */
  searchable?: boolean;
  /** @default "Filter rows…" */
  searchPlaceholder?: string;
  /** Column dropdown filters shown in the toolbar. @default [] */
  filters?: DataTableFilter[];
  /** Sort applied on first render. */
  initialSort?: { key: string; dir: "asc" | "desc" };
  /** Toolbar title shown left of the filter controls. */
  caption?: string;
  /** Show the "n of m rows" readout. Default true. @default true */
  rowCount?: boolean;
  /** @default "No rows match these filters." */
  emptyMessage?: string;
  onRowClick?: (row: Row) => void;
  style?: React.CSSProperties;
}
export declare function DataTable<Row = any>(props: DataTableProps<Row>): React.JSX.Element;
