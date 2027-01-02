import type React from "react";

export interface SankeyNode {
  id: string;
  label: string;
  /** Column from the left, starting at 0. @default its place on the longest path */
  column?: number;
  /** CSS color. @default the chart palette, in order */
  color?: string;
}
export interface SankeyLink {
  /** Id of the node it leaves. */
  source: string;
  /** Id of the node it reaches. */
  target: string;
  value: number;
  /** Which end gives the band its color. @default "source" */
  color?: "source" | "target";
}

export interface SankeyChartProps {
  /** Render a skeleton in the chart's footprint (see Skeleton). */
  loading?: boolean;
  /** Parts, top to bottom within their column. Put the largest first. */
  nodes: SankeyNode[];
  links: SankeyLink[];
  /** Height in px. @default 320 */
  height?: number;
  /** The chart scrolls sideways below this width, so names stay readable. @default 560 */
  minWidth?: number;
  /** Turns values into text. @default compact numbers */
  formatValue?: (value: number) => string;
  caption?: React.ReactNode;
  hint?: React.ReactNode;
  /** Accessible name. @default the caption */
  label?: string;
  /** Leave out the frame, for use inside a Card. @default false */
  bare?: boolean;
  /** Makes each part a button. */
  onSelect?: (node: SankeyNode & { value: number }) => void;
  style?: React.CSSProperties;
}
/** Where an amount comes from and where it goes, as bands between columns: money in to money out, tickets to outcomes. */
export declare function SankeyChart(props: SankeyChartProps): React.JSX.Element;
