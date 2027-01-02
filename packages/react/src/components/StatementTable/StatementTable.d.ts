import type React from "react";

export interface StatementColumn {
  key: string;
  /** The period or measure: "Nov 2026", "31 to 60 days". */
  label: string;
}

export interface StatementRow {
  /** @default its path of labels. Needed for `defaultCollapsed`. */
  id?: string;
  label: string;
  /** One value for each column, in order, or by column key. */
  values?: (number | null)[] | Record<string, number | null>;
  /** Lines under this one. Makes it a group that opens and closes. */
  children?: StatementRow[];
  /** Sets it apart as a total. */
  total?: boolean;
  /** Leave a group's own values out while its lines show, when a total line follows. */
  hideWhenOpen?: boolean;
}

export interface StatementTableProps {
  /** Render a skeleton in the table's footprint (see Skeleton). */
  loading?: boolean;
  columns: StatementColumn[];
  rows: StatementRow[];
  /** Names the table for screen readers. */
  caption?: string;
  /** ISO 4217 code. @default "USD" */
  currency?: string;
  /** Turns values into text. @default accounting style, with parentheses below zero */
  formatValue?: (value: number) => string;
  /** Ids of groups that start closed. @default [] */
  defaultCollapsed?: string[];
  /** Makes each line a button, to open what is behind it. */
  onSelect?: (row: StatementRow) => void;
  /** Heading of the first column. @default "Account" */
  labelHeading?: string;
  /** Keep the first column in view while the periods scroll. @default true */
  stickyColumn?: boolean;
  style?: React.CSSProperties;
}
/** A financial statement: lines grouped under headings, a column for each period, and totals that stand out. */
export declare function StatementTable(props: StatementTableProps): React.JSX.Element;
