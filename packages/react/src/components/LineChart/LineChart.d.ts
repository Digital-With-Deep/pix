import type React from "react";

export interface ChartSeries {
  label: string;
  /** CSS colour. @default the chart palette, in order */
  color?: string;
}
export interface LineChartPoint {
  /** Text on the x axis, such as a day. */
  label: string;
  /** One value per series. `null` leaves a gap. */
  values: (number | null)[];
}

export interface LineChartProps {
  /** Render a skeleton in the chart's footprint (see Skeleton). */
  loading?: boolean;
  /** Points from oldest to newest. */
  data: LineChartPoint[];
  /** Up to six series that share one scale. */
  series: ChartSeries[];
  /** Tint under each line. Best with one series. @default false */
  area?: boolean;
  /** Plot height in px. @default 220 */
  height?: number;
  /** Heading over the chart. */
  caption?: React.ReactNode;
  /** Short text at the end of the heading, such as the period. */
  hint?: React.ReactNode;
  /** Accessible name. @default the caption */
  label?: string;
  /** Turns values into text on the axis and in the readout. @default compact numbers */
  formatValue?: (value: number) => string;
  /** A dashed line for a budget, limit or target. */
  reference?: { value: number; label: string };
  /** Lowest value on the axis. @default 0, or lower when the data is */
  min?: number;
  max?: number;
  /** Leave out the frame, for use inside a Card. @default false */
  bare?: boolean;
  /** @default true with two or more series */
  legend?: boolean;
  style?: React.CSSProperties;
}
/** Change over time, for up to six series on one scale, with a readout on hover and by keyboard. */
export declare function LineChart(props: LineChartProps): React.JSX.Element;

export interface SparklineProps {
  /** Render a skeleton in the line's footprint (see Skeleton). */
  loading?: boolean;
  values: number[];
  /** @default 96 */
  width?: number;
  /** @default 28 */
  height?: number;
  /** CSS colour. @default the first chart colour */
  color?: string;
  /** @default true */
  area?: boolean;
  /** What the trend says, such as "Runs up 12% this week". Without one the line is decorative. */
  label?: string;
  style?: React.CSSProperties;
}
/** A word-sized line with no axes, to sit beside a number. */
export declare function Sparkline(props: SparklineProps): React.JSX.Element;
