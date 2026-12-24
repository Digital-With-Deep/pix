import type React from "react";

export interface RadarChartSeries {
  label: string;
  /** One score per axis. */
  values: number[];
  /** CSS colour. @default the chart palette, in order */
  color?: string;
}

export interface RadarChartProps {
  /** Render a skeleton in the chart's footprint (see Skeleton). */
  loading?: boolean;
  /** Names of the five to eight scores. */
  axes: string[];
  /** One to three things to compare. */
  series: RadarChartSeries[];
  /** Top of every axis. @default 100 */
  max?: number;
  /** Rings of the grid. @default 4 */
  rings?: number;
  /** @default 300 */
  height?: number;
  caption?: React.ReactNode;
  hint?: React.ReactNode;
  /** Accessible name. @default the caption */
  label?: string;
  formatValue?: (value: number) => string;
  /** Leave out the frame, for use inside a Card. @default false */
  bare?: boolean;
  style?: React.CSSProperties;
}

/** Two or three things compared across the same five to eight scores, such as models across eval categories. */
export declare function RadarChart(props: RadarChartProps): React.JSX.Element;
