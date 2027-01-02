import type React from "react";

export interface FilterBarOption {
  value: string;
  label: string;
  /** How many rows it matches. */
  count?: number;
}

export interface FilterBarFilter<Row = any> {
  /** The row property it reads in `filterRows`, and its key in `value`. */
  key: string;
  label: string;
  /** `options` lists choices, `number` and `date` take a range. @default "options" */
  type?: "options" | "number" | "date";
  /** For `options`. More than eight get a search box. */
  options?: (string | FilterBarOption)[];
  /** `false` allows one choice at a time. @default true */
  multiple?: boolean;
  /** Turns the ends of a range into text on the button. */
  format?: (value: string) => string;
  /** Reads the value from a row, when it is not the property named by `key`. */
  get?: (row: Row) => unknown;
}

/** What each filter is set to. A range is `[from, to]`, with an empty string for an open end. */
export type FilterBarValue = Record<string, string[]>;

export interface FilterBarProps {
  /** Render a skeleton in the bar's footprint (see Skeleton). */
  loading?: boolean;
  filters: FilterBarFilter[];
  /** Controlled. */
  value?: FilterBarValue;
  /** @default {} */
  defaultValue?: FilterBarValue;
  onChange?: (value: FilterBarValue) => void;
  /** Controlled search text. */
  search?: string;
  /** @default "" */
  defaultSearch?: string;
  onSearchChange?: (search: string) => void;
  /** @default "Search" */
  searchPlaceholder?: string;
  /** @default true */
  searchable?: boolean;
  /** Short text at the end, such as "24 of 180 payments". */
  summary?: React.ReactNode;
  /** More controls at the end, such as Export. */
  children?: React.ReactNode;
  /** Accessible name. @default "Filters" */
  label?: string;
  style?: React.CSSProperties;
}
/** Search and filters over a list. Every filter says what it is set to, and each one can be cleared on its own. */
export declare function FilterBar(props: FilterBarProps): React.JSX.Element;

/** Rows that pass every filter and hold every word of the search. */
export declare function filterRows<Row>(rows: Row[], filters: FilterBarFilter<Row>[], value?: FilterBarValue, search?: string, searchKeys?: (keyof Row & string)[]): Row[];
