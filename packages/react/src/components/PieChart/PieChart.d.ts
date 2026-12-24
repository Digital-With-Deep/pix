import type React from "react";

export interface PieChartSlice {
  label: string;
  value: number;
  /** CSS colour. @default the chart palette, in order */
  color?: string;
}

export interface PieChartProps {
  /** Render a skeleton in the chart's footprint (see Skeleton). */
  loading?: boolean;
  /** Parts of one whole, in the order to draw them. Largest first reads best. */
  data: PieChartSlice[];
  /** @default "donut" */
  variant?: "donut" | "pie";
  /** Diameter in px. @default 168 */
  size?: number;
  caption?: React.ReactNode;
  hint?: React.ReactNode;
  /** Accessible name. @default the caption */
  label?: string;
  /** Text in the middle of the donut. @default the total */
  center?: React.ReactNode;
  /** @default "Total" */
  centerLabel?: React.ReactNode;
  formatValue?: (value: number) => string;
  /** Parts past this number are added up as Other. @default 6 */
  maxSlices?: number;
  /** Leave out the frame, for use inside a Card. @default false */
  bare?: boolean;
  /** Makes each part a button, to filter by it. */
  onSelect?: (slice: PieChartSlice) => void;
  style?: React.CSSProperties;
}

/** Parts of one whole, as a ring or a pie, with every part named, valued and given its share. */
export declare function PieChart(props: PieChartProps): React.JSX.Element;
