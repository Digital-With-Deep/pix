import type React from "react";

export interface PaginationProps {
  /** Render a skeleton in the control's footprint (see Skeleton). */
  loading?: boolean;
  /** Current page, from 1. Controlled. */
  page?: number;
  /** @default 1 */
  defaultPage?: number;
  onChange?: (page: number) => void;
  /** Number of items in all. Gives the number of pages and the range text. */
  total?: number;
  /** @default 20 */
  pageSize?: number;
  /** Number of pages, when `total` is unknown. */
  pageCount?: number;
  /** Page sizes to offer, such as [20, 50, 100]. */
  pageSizes?: number[];
  onPageSizeChange?: (pageSize: number) => void;
  /** Page numbers, or only previous and next. @default "numbers" */
  variant?: "numbers" | "simple";
  /** Pages shown on each side of the current one. @default 1 */
  around?: number;
  /** What the list holds, for "No runs". @default "results" */
  itemName?: string;
  /** Accessible name of the landmark. @default "Pages" */
  label?: string;
  disabled?: boolean;
  style?: React.CSSProperties;
}

/** Moves through a long list in pages, with page numbers, the current range and an optional page size. */
export declare function Pagination(props: PaginationProps): React.JSX.Element;
