import type React from "react";

export interface AllocationBarItem {
  label: string;
  value: number;
  /** One line under the name. */
  hint?: React.ReactNode;
  /** CSS color. @default the chart palette, in order */
  color?: string;
}

export interface AllocationBarProps {
  /** Render a skeleton in the bar's footprint (see Skeleton). */
  loading?: boolean;
  /** Parts of one whole, largest first. Six at most read well. */
  items: AllocationBarItem[];
  /** The whole, when it is more than the parts add up to: a budget, a limit. The difference shows in gray. */
  total?: number;
  /** Bar height in px. @default 14 */
  height?: number;
  /** Turns values into text. @default compact numbers */
  formatValue?: (value: number) => string;
  /** Name of what the parts leave of `total`. @default "Left" */
  restLabel?: string;
  /** Accessible name. @default "Allocation" */
  label?: string;
  /** Name every part under the bar. Without it, say the numbers nearby. @default true */
  showList?: boolean;
  /** Columns in the list, when there is room. @default 1 */
  columns?: 1 | 2;
  /** Makes each name a button, to filter by it. */
  onSelect?: (item: AllocationBarItem) => void;
  style?: React.CSSProperties;
}
/** One total split into its parts, as a single bar with every part named, valued and given its share. */
export declare function AllocationBar(props: AllocationBarProps): React.JSX.Element;
